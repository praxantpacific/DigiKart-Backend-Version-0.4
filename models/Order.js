const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    plan: String,
    price: Number,
    quantity: Number,
    image: String
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema({
  reference: {
    type: String,
    required: true
  },

  products: [productSchema],

  total: {
    type: Number,
    required: true
  },

  paymentProof: {
    type: String,
    default: null
  },

  username: {
  type: String,
  required: true,
},

  status: {
    type: String,
    default: "Pending"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Order", orderSchema);