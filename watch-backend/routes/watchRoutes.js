import express from "express";
import {
  createWatch,
  getAllWatches,
  updateWatch,
  deleteWatch,
} from "../controllers/watchController.js";
import Watch from "../models/Watch.js";

const router = express.Router();

// Create new watch
router.get("/", async (req, res) => {
  const watches = await Watch.find();
  res.json({ success: true, watches });
});

// 🔹 GET SINGLE WATCH (WITH REPLACEMENT POPULATED)
router.get("/:id", async (req, res) => {
  try {
    const watch = await Watch.findById(req.params.id)
      .populate("replacementProductId");

    if (!watch) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({ success: true, watch });
  } catch (err) {
    console.error("WATCH FETCH ERROR 🔥:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// 🔁 SIMILAR PRODUCTS
router.get("/similar/:id", async (req, res) => {
  try {
    const current = await Watch.findById(req.params.id);

    const similar = await Watch.find({
      category: current.category,
      status: "AVAILABLE",
      _id: { $ne: current._id },
    }).limit(4);

    res.json({ success: true, products: similar });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});



export default router;
