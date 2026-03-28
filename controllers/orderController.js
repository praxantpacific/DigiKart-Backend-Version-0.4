const Order = require("../models/Order");

// ================= CREATE ORDER =================
exports.createOrder = async (req, res) => {
  try {
    const { reference, products, total, username } = req.body;

    // uploaded file (multer)
    const paymentProof = req.file ? req.file.filename : null;

    // Parse products safely
    let parsedProducts = [];
    if (products) {
      try {
        parsedProducts = JSON.parse(products);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid products format"
        });
      }
    }

    // Create order
    const order = new Order({
      reference,
      products: parsedProducts,
      total,
      username: username || "Guest",
      paymentProof
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: "Order submitted successfully",
      order
    });

  } catch (error) {
    console.error("Order creation error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating order"
    });
  }
};

// ================= GET USER ORDERS =================
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching orders"
    });
  }
};

// ================= GET ALL ORDERS (ADMIN) =================
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching all orders"
    });
  }
};

// ================= DELETE SINGLE ORDER =================
exports.deleteOrder = async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      message: "Order deleted"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Delete failed"
    });
  }
};

// ================= DELETE ALL ORDERS (ADMIN) =================
exports.deleteAllOrders = async (req, res) => {
  try {
    await Order.deleteMany();

    res.json({
      success: true,
      message: "All orders deleted"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Delete all failed"
    });
  }
};