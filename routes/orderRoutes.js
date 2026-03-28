const express = require("express");
const fs = require("fs");
const router = express.Router();
const multer = require("multer");

const {
  createOrder,
  getOrders,
  deleteOrder,
  deleteAllOrders,
  getAllOrders
} = require("../controllers/orderController");

const adminOnly = require("../middleware/adminMiddleware");

// ===== ENSURE UPLOADS FOLDER EXISTS =====
const uploadDir = "uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ===== MULTER STORAGE =====
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

// ===== ASYNC HANDLER WRAPPER =====
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ===== ROUTES =====

// Create order with payment proof upload
router.post("/create", upload.single("paymentProof"), asyncHandler(createOrder));

// Get all orders for current user
router.get("/", asyncHandler(getOrders));

// Admin only route to get all orders
router.get("/admin/orders", adminOnly, asyncHandler(getAllOrders));

// Delete single order
router.delete("/:id", asyncHandler(deleteOrder));

// Delete all orders (admin only)
router.delete("/", adminOnly, asyncHandler(deleteAllOrders));

module.exports = router;