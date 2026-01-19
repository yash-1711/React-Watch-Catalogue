import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Watch from "../models/Watch.js";
import Invoice from "../models/Invoice.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { generateInvoicePDF } from "../utils/generateInvoicePdf.js";

const router = express.Router();

/* ================= PLACE ORDER ================= */
router.post("/place", authMiddleware, async (req, res) => {
  try {
    const { products, totalAmount, address } = req.body;
    // ================= STOCK VALIDATION =================
for (const item of products) {
  const product = await Watch.findById(item.productId || item._id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  if (product.status !== "AVAILABLE") {
    return res.status(400).json({
      success: false,
      message: `${product.name} is not available`,
    });
  }

  if (product.stock < item.quantity) {
    return res.status(400).json({
      success: false,
      message: `${product.name} has only ${product.stock} items in stock`,
    });
  }
}
// ================= END STOCK VALIDATION =================

    const paymentMethod = req.body.paymentMethod?.toLowerCase() || "cod";

    // 🛑 BASIC VALIDATION
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No items in order",
      });
    }

    if (!address) {
      return res.status(400).json({
        success: false,
        message: "Address is required",
      });
    }

    /* ================= STOCK VALIDATION ================= */
    for (const item of products) {
      const product = await Watch.findById(item.productId || item._id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is out of stock`,
        });
      }
    }

    /* ================= CREATE ORDER ================= */
    const order = new Order({
      userId: req.user.id,
      products: products.map(p => ({
        productId: p.productId || p._id,
        name: p.name,
        price: p.price,
        quantity: p.quantity,
        images: [p.image],
      })),
      totalAmount,
      paymentMethod,
      address,
      status: "PENDING",
      createdAt: new Date(),
    });

    await order.save();

    // ================= STOCK REDUCTION =================
for (const item of products) {
  const product = await Watch.findById(item.productId || item._id);

  product.stock -= item.quantity;

  if (product.stock <= 0) {
    product.stock = 0;
    product.status = "OUT_OF_STOCK";
  }

  await product.save();
}
// ================= END STOCK REDUCTION =================


    /* ================= INVOICE LOGIC ================= */
    const invoiceNumber = `INV-${Date.now()}`;

    const subtotal = totalAmount;
    const tax = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + tax;

    const invoice = await Invoice.create({
      invoiceNumber,
      orderId: order._id,
      userId: req.user.id,
      items: order.products,
      billingAddress: address,
      subtotal,
      tax,
      totalAmount: grandTotal,
    });

    const pdfPath = generateInvoicePDF(invoice);
    invoice.pdfPath = pdfPath;
    await invoice.save();

    /* ================= AUTO STATUS UPDATES ================= */
    setTimeout(async () => {
      await Order.findByIdAndUpdate(order._id, {
        status: "IN_TRANSIT",
      });
    }, 60000);

    setTimeout(async () => {
      await Order.findByIdAndUpdate(order._id, {
        status: "DELIVERED",
      });
    }, 120000);

    res.status(201).json({
      success: true,
      order,
      invoiceId: invoice._id,
    });

  } catch (error) {
    console.error("Place Order Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while placing order",
    });
  }
});

/* ================= MY ORDERS ================= */
router.get("/my-orders", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching orders",
    });
  }
});

/* ================= FREQUENTLY BOUGHT TOGETHER ================= */
router.get("/frequently-bought/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    const pid = new mongoose.Types.ObjectId(productId);

    const orders = await Order.find({
      "products.productId": pid,
    });

    const freqMap = {};

    orders.forEach(order => {
      order.products.forEach(p => {
        if (p.productId.toString() !== productId) {
          freqMap[p.productId] = (freqMap[p.productId] || 0) + 1;
        }
      });
    });

    let sortedProductIds = Object.keys(freqMap)
      .sort((a, b) => freqMap[b] - freqMap[a])
      .slice(0, 4);

    // 🔁 FALLBACK: same category
    if (sortedProductIds.length === 0) {
      const currentProduct = await Watch.findById(productId);

      const fallbackProducts = await Watch.find({
        category: currentProduct.category,
        status: "AVAILABLE",
        _id: { $ne: productId },
      }).limit(4);

      return res.json({ success: true, products: fallbackProducts });
    }

    const products = await Watch.find({
      _id: { $in: sortedProductIds },
      status: "AVAILABLE",
    });

    res.json({ success: true, products });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch suggestions",
    });
  }
});

export default router;
