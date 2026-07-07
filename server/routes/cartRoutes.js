const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  addItemToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

// All cart routes require authentication
router.use(authMiddleware);

// Get current user's cart
router.get("/", getCart);

// Add an item to the cart
router.post("/items", addItemToCart);

// Update quantity of a cart item
router.patch("/items/:itemId", updateCartItem);

// Remove a single cart item
router.delete("/items/:itemId", removeCartItem);

// Clear the entire cart
router.delete("/", clearCart);

module.exports = router;