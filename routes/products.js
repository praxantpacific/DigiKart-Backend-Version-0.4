const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// 🔎 SEARCH FIRST
router.get("/search", async (req, res) => {
  try {
    const query = req.query.q;

    if (!query || query.trim() === "") return res.json([]);

    const products = await Product.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    }).limit(20);

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
});

// GET all
router.get("/", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// POST
router.post("/", async (req, res) => {
  const newProduct = new Product(req.body);
  await newProduct.save();
  res.status(201).json(newProduct);
});

module.exports = router;