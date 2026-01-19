import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "my_ultra_secure_secret_key_987";

// ✅ REGISTER
router.post("/register", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashed });

    res.json({ success: true, message: "Registration successful" });
  } catch (err) {
    console.error("Register Error:", err.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});


// ✅ LOGIN
router.post("/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email & password required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err.message);
    res.status(500).json({ success: false, message: "Login failed" });
  }
});

// ✅ GET LOGGED USER
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json({ success: true, user });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.put("/update-phone", authMiddleware, async (req, res) => {
  try {
    const { phone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { phone },
      { new: true }
    );

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save phone" });
  }
});



router.post("/save-address", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const address = req.body;

    if (
      !address.name ||
      !address.phone ||
      !address.addressLine1 ||
      !address.city ||
      !address.state ||
      !address.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid address data",
      });
    }

    user.addresses.push(address); // ✅ add ONE address

    await user.save();

    res.json({
      success: true,
      addresses: user.addresses,
    });
  } catch (err) {
    console.error("Save address error:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to save address",
    });
  }
});

// ✅ GET USER SAVED ADDRESSES
router.get("/addresses", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("addresses");

    res.json({
      success: true,
      addresses: user.addresses || []
    });
  } catch (err) {
    console.error("Fetch address error:", err.message);
    res.status(500).json({ success: false, message: "Failed to fetch addresses" });
  }
});


router.delete("/delete-address/:index", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const index = parseInt(req.params.index, 10);

    if (index < 0 || index >= user.addresses.length) {
      return res.status(400).json({ success: false });
    }

    user.addresses.splice(index, 1);
    await user.save();

    res.json({ success: true, addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});




export default router;
