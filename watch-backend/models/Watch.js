import mongoose from "mongoose";

const watchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      trim: true,
    },

    category: {
      type: String,
      enum: ["men", "women", "luxury"],
      required: true,
      set: (value) => value.trim().toLowerCase(),
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "OUT_OF_STOCK", "DISCONTINUED"],
      default: "AVAILABLE",
    },

    stock: {
      type: Number,
      default: 0,
    },

    replacementProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Watch",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Watch", watchSchema);
