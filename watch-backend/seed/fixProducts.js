import mongoose from "mongoose";
import dotenv from "dotenv";
import Watch from "../models/Watch.js";

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB connected");

    const products = await Watch.find();
    console.log(`Found ${products.length} products`);

    for (const product of products) {
      let updated = false;

      // 1️⃣ Fix stock
      if (typeof product.stock !== "number") {
        product.stock = 10; // default initial stock
        updated = true;
      }

      // 2️⃣ Fix status
      if (!product.status) {
        product.status = product.stock > 0 ? "ACTIVE" : "OUT_OF_STOCK";
        updated = true;
      }

      // 3️⃣ Fix replacementProductId
      if (
        product.replacementProductId === undefined ||
        product.replacementProductId === "" ||
        product.replacementProductId === "null"
      ) {
        product.replacementProductId = null;
        updated = true;
      }

      if (updated) {
        await product.save();
        console.log(`✔ Fixed product: ${product.name}`);
      }
    }

    console.log("✅ Product migration completed");
    process.exit();
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  }
};

run();
