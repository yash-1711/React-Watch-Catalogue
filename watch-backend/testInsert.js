import mongoose from "mongoose";
import User from "./models/user.js"; // adjust path if models folder is elsewhere

const run = async () => {
  try {
    // connect to your local MongoDB
    await mongoose.connect("mongodb://127.0.0.1:27017/watchcatalogue", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // insert a test user
    const testUser = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "hashedpassword",
    });

    console.log("✅ Inserted user:", testUser);

    // close connection
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
};

run();
