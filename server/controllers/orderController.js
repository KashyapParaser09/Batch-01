const Order = require("../models/Order");
const Cart = require("../models/Cart");

const asyncHandler = require("../utils/asyncHandler");

const placeOrder = asyncHandler(async (req, res) => {

  // Find the user's cart
  const cart = await Cart.findOne({
    user: req.user._id,
  }).populate("items.menuItem");

  if (!cart) {
    res.status(404);
    throw new Error("Cart not found.");
  }

  if (cart.items.length === 0) {
    res.status(400);
    throw new Error("Your cart is empty.");
  }

  // Convert cart items into order items
  const orderItems = cart.items.map((item) => ({
    menuItem: item.menuItem._id,
    name: item.menuItem.name,
    price: item.menuItem.price,
    quantity: item.quantity,
    customization: item.customization,
  }));

  // Create the order
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    totalAmount: cart.totalAmount,
  });

  // Clear the cart
  cart.items = [];
  cart.totalAmount = 0;

  await cart.save();

  res.status(201).json({
    message: "Order placed successfully.",
    order,
  });

});

//Get order history for a user
const getMyOrders = asyncHandler(async (req, res) => {

  const orders = await Order.find({
    user: req.user._id,
  }).sort({
    createdAt: -1,
  });

  res.status(200).json(orders);

});

//Get order by ID for a user
const getOrderById = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found.");
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Access denied.");
  }

  res.status(200).json(order);

});

// Admin: Get all orders
const updateOrderStatus = asyncHandler(async (req, res) => {

  const { status } = req.body;

  const allowedStatuses = [
    "Pending",
    "Preparing",
    "Ready",
    "Completed",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    res.status(400);
    throw new Error("Invalid order status.");
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found.");
  }

  order.status = status;

  await order.save();

  res.status(200).json({
    message: "Order status updated successfully.",
    order,
  });

});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
};