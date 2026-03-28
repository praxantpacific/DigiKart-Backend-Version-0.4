// authController.js
const User = require("../models/User"); 
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// ✅ SIGNUP CONTROLLER
const signupUser = async (req, res) => {
  const { name, email, password, promo, isAdmin } = req.body;

  try {
    // 🔒 Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // 🔑 Admin condition
    const ADMIN_SECRET = "AdministratorX";
    const shouldBeAdmin = trimmedEmail.endsWith("@admin.com") && promo === ADMIN_SECRET;

    // 🔹 Check if email already exists in User or Admin collection
    const existingUser = await User.findOne({ email: trimmedEmail });
    const existingAdmin = await Admin.findOne({ email: trimmedEmail });

    if (existingUser || existingAdmin) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 🔹 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔹 Create Admin or User accordingly
    if (shouldBeAdmin) {
      const newAdmin = await Admin.create({
        name: name.trim(),
        email: trimmedEmail,
        password: hashedPassword,
      });

      return res.status(201).json({
        _id: newAdmin._id,
        email: newAdmin.email,
        role: "admin",
        token: generateToken(newAdmin._id, "admin"),
      });
    }

    // Normal user creation
    const newUser = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      _id: newUser._id,
      email: newUser.email,
      role: "user",
      token: generateToken(newUser._id, "user"),
    });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: error.message || "Signup failed" });
  }
};

// ✅ LOGIN CONTROLLER (existing)
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const trimmedEmail = email?.trim().toLowerCase();

    // 🔴 Check Admin first
    const admin = await Admin.findOne({ email: trimmedEmail });
    if (admin) {
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return res.status(401).json({ message: "Invalid admin credentials" });

      return res.json({
        _id: admin._id,
        email: admin.email,
        role: "admin",
        token: generateToken(admin._id, "admin"),
      });
    }

    // 🔵 Check normal user
    const user = await User.findOne({ email: trimmedEmail });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    res.json({
      _id: user._id,
      email: user.email,
      role: "user",
      token: generateToken(user._id, "user"),
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { signupUser, loginUser };