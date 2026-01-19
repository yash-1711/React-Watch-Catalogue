import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  name: String,
  phone: String,
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  pincode: String,
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: { type: String, default: "" },
  addresses: [addressSchema],   // ✅ IMPORTANT
});

export default mongoose.model("User", userSchema);
