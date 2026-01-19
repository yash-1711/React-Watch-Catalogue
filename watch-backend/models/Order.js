import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  products: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Watch" },
      name: String,
      price: Number,
      quantity: Number,
      images: [String],
    },
  ],

  totalAmount: {
    type: Number,
    required: true,
  },

  paymentMethod: {
  type: String,
  required: true,
  enum: ["cod", "razorpay"],
},


  address: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },

  status: {
  type: String,
  enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
  default: "PENDING",
},


  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
