import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoute from "./routes/auth.js";
import orderRoutes from "./routes/order.js";
import connectDB from "./config/db.js";
import watchRoutes from "./routes/watchRoutes.js";
import invoiceRoutes from "./routes/invoice.js";
import razorpayRoutes from "./routes/razorpayRoutes.js";
dotenv.config();

// ✅ CONNECT DATABASE ONLY ONCE
connectDB();


console.log("JWT SECRET:", process.env.JWT_SECRET);


const app = express();
app.use(cors());
app.use(express.json());


app.get("/test", (req, res) => {
  res.send("Server is working");
});

// ✅ Routes
app.use("/api/orders", orderRoutes);
app.use("/api/watches", watchRoutes);
app.use("/api/auth", authRoute);
app.use("/api", razorpayRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/images", express.static("images"));
app.use("/api/invoices", invoiceRoutes);



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
