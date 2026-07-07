const Cart = require("../models/Cart");
const MenuItem = require("../models/MenuItem");

const asyncHandler = require("../utils/asyncHandler");

const {
  getDefaultCustomization,
  isSameCustomization,
  calculateCartTotal,
} = require("../utils/cartUtils");

/**
 * Helper function to populate menu items and recalculate cart total
 */
const populateAndCalculate = async (cart) => {
  await cart.populate("items.menuItem");

  cart.totalAmount = calculateCartTotal(cart);

  await cart.save();

  return cart;
};

/**
 * @desc Get logged-in user's cart
 * @route GET /api/cart
 */
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
    });
  }

  await populateAndCalculate(cart);

  res.status(200).json(cart);
});

/**
 * @desc Add item to cart
 * @route POST /api/cart/items
 */
const addItemToCart = asyncHandler(async (req, res) => {
  const {
    menuItemId,
    quantity = 1,
    customization,
  } = req.body;

  if (quantity < 1) {
    res.status(400);
    throw new Error("Quantity must be at least 1.");
  }

  const menuItem = await MenuItem.findById(menuItemId);

  if (!menuItem) {
    res.status(404);
    throw new Error("Menu item not found.");
  }

  if (!menuItem.available) {
    res.status(400);
    throw new Error("This menu item is currently unavailable.");
  }

  const normalizedCustomization =
    getDefaultCustomization(customization);

  let cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
    });
  }

  const existingItem = cart.items.find((item) => {
    return (
      item.menuItem.toString() === menuItemId &&
      isSameCustomization(
        item.customization,
        normalizedCustomization
      )
    );
  });

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      menuItem: menuItemId,
      quantity,
      customization: normalizedCustomization,
    });
  }

  await populateAndCalculate(cart);

  res.status(200).json({
    message: "Item added to cart successfully.",
    cart,
  });
});

/**
 * @desc Update quantity
 * @route PATCH /api/cart/items/:itemId
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  if (quantity < 1) {
    res.status(400);
    throw new Error("Quantity must be at least 1.");
  }

  const cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    res.status(404);
    throw new Error("Cart not found.");
  }

  const item = cart.items.id(req.params.itemId);

  if (!item) {
    res.status(404);
    throw new Error("Cart item not found.");
  }

  item.quantity = quantity;

  await populateAndCalculate(cart);

  res.status(200).json({
    message: "Cart updated successfully.",
    cart,
  });
});

/**
 * @desc Remove cart item
 * @route DELETE /api/cart/items/:itemId
 */
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    res.status(404);
    throw new Error("Cart not found.");
  }

  const item = cart.items.id(req.params.itemId);

  if (!item) {
    res.status(404);
    throw new Error("Cart item not found.");
  }

  item.deleteOne();

  await populateAndCalculate(cart);

  res.status(200).json({
    message: "Item removed from cart.",
    cart,
  });
});

/**
 * @desc Clear cart
 * @route DELETE /api/cart
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    res.status(404);
    throw new Error("Cart not found.");
  }

  cart.items = [];

  await populateAndCalculate(cart);

  res.status(200).json({
    message: "Cart cleared successfully.",
    cart,
  });
});

module.exports = {
  getCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};