import express from "express";
import Invoice from "../models/Invoice.js";
import authMiddleware from "../middleware/authMiddleware.js";
import path from "path";

const router = express.Router();

// Get user invoices
router.get("/my-invoices", authMiddleware, async (req, res) => {
  const invoices = await Invoice.find({ userId: req.user.id })
    .sort({ createdAt: -1 });

  res.json({ success: true, invoices });
});

// Download invoice PDF
router.get("/download/:id", authMiddleware, async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    return res.status(404).send("Invoice not found");
  }

  res.download(path.resolve(invoice.pdfPath));
});

export default router;
