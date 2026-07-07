const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    customization: {
      milk: {
        type: String,
        enum: ["Regular", "Skim", "Soy", "Oat", "Almond"],
        default: "Regular",
      },

      sugar: {
        type: String,
        enum: ["No Sugar", "Less", "Normal", "Extra"],
        default: "Normal",
      },

      temperature: {
        type: String,
        enum: ["Hot", "Cold"],
        default: "Hot",
      },

      extraShot: {
        type: Boolean,
        default: false,
      },
    },
  },
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      required: true,
    },

    items: [cartItemSchema],

    totalAmount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Cart", cartSchema);