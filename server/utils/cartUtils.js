const getDefaultCustomization = (customization = {}) => ({
  milk: customization.milk || "Regular",
  sugar: customization.sugar || "Normal",
  temperature: customization.temperature || "Hot",
  extraShot: customization.extraShot || false,
});

const isSameCustomization = (itemCustomization, newCustomization) => {
  return (
    itemCustomization.milk === newCustomization.milk &&
    itemCustomization.sugar === newCustomization.sugar &&
    itemCustomization.temperature === newCustomization.temperature &&
    itemCustomization.extraShot === newCustomization.extraShot
  );
};

const calculateCartTotal = (cart) => {
  return cart.items.reduce((total, item) => {
    return total + item.menuItem.price * item.quantity;
  }, 0);
};

const prepareCart = async (cart) => {
  await cart.populate("items.menuItem");

  cart.totalAmount = calculateCartTotal(cart);

  await cart.save();

  return cart;
};

module.exports = {
  getDefaultCustomization,
  isSameCustomization,
  calculateCartTotal,
  prepareCart,
};