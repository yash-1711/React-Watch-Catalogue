import express from "express";
import axios from "axios";

const router = express.Router();

// Fetch watches from RapidAPI
router.get("/watches", async (req, res) => {
  try {
    const response = await axios.get("https://ecommerce-api3.p.rapidapi.com/watches", {
      headers: {
        "x-rapidapi-key": "YOUR_RAPIDAPI_KEY", // 🔒 Replace with your actual RapidAPI key
        "x-rapidapi-host": "ecommerce-api3.p.rapidapi.com",
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching watches:", error.message);
    res.status(500).json({ message: "Failed to fetch watch data" });
  }
});

export default router;
