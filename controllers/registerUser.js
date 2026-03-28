const User = require("../models/User");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

const registerUser = async (req, res) => {
  const { name, email, password, promo } = req.body;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  try {
    // ✅ Safe email normalization
    const trimmedEmail = (email || "").trim().toLowerCase();

    if (!trimmedEmail) {
      return res.status(400).json({ message: "Valid email is required" });
    }

    if (!name || !password) {
      return res.status(400).json({ message: "Name and password are required" });
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Admin condition
    const isAdmin = trimmedEmail.endsWith("@admin.com") && promo === ADMIN_SECRET;

    if (isAdmin) {
      // 🔹 Check if admin already exists
      const existingAdmin = await Admin.findOne({ email: trimmedEmail });
      if (existingAdmin) {
        return res.status(400).json({ message: "Admin already exists" });
      }

      // 🔹 Create new Admin
      const newAdmin = await Admin.create({
        name: name.trim(),
        email: trimmedEmail,
        password: hashedPassword,
        role: "admin",
      });

      return res.status(201).json({
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: "admin",
      });
    }

    // ✅ Normal user flow
    const existingUser = await User.findOne({ email: trimmedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const newUser = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      password: hashedPassword,
      promo,
      role: "user",
    });

    res.status(201).json({
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: "user",
    });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser };