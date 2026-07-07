const express = require("express");

const {
  placeOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

/*
 * Customer Routes
 */

// Place a new order
router.post("/", authMiddleware, placeOrder);

// Get all orders of the logged-in user
router.get("/", authMiddleware, getMyOrders);

// Get a specific order
router.get("/:id", authMiddleware, getOrderById);

/*
 * Admin Route
 */

// Update order status
router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

module.exports = router;