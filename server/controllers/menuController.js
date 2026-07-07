const MenuItem = require("../models/MenuItem");

// Create Menu Item
const createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      image,
      available,
    } = req.body;

    // Basic validation
    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        message: "Please provide all required fields.",
      });
    }

    const menuItem = await MenuItem.create({
      name,
      description,
      category,
      price,
      image,
      available,
    });

    res.status(201).json({
      message: "Menu item created successfully.",
      menuItem,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Menu Items
const getMenuItems = async (req, res) => {
  try {
    const {
      search,
      category,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Show only available items to customers
    query.available = true;

    // Search by name
    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    let menuQuery = MenuItem.find(query);

    // Sort
    if (sort) {
      menuQuery = menuQuery.sort(sort);
    }

    // Pagination
    const skip = (page - 1) * limit;

    menuQuery = menuQuery.skip(skip).limit(Number(limit));

    const menuItems = await menuQuery;

    const totalItems = await MenuItem.countDocuments(query);

    res.status(200).json({
      totalItems,
      currentPage: Number(page),
      totalPages: Math.ceil(totalItems / limit),
      menuItems,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get Single Menu Item
const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found.",
      });
    }

    res.status(200).json(menuItem);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Update Menu Item
const updateMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found.",
      });
    }

    res.status(200).json({
      message: "Menu item updated successfully.",
      menuItem,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Delete Menu Item
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

    if (!menuItem) {
      return res.status(404).json({
        message: "Menu item not found.",
      });
    }

    res.status(200).json({
      message: "Menu item deleted successfully.",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createMenuItem,
  getMenuItems,
  getMenuItemById,
  updateMenuItem,
  deleteMenuItem,
};