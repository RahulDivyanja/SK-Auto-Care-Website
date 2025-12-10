import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  name: String,
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  address: { type: String, required: true },
  mobile: { type: String, required: true },
  productList: { type: [OrderItemSchema], required: true },
  totalAmount: { type: Number, required: true },
  orderDate: { type: Date, default: Date.now },
  status: { type: String, default: "Pending" },
  paymentStatus: { type: String, default: "Unpaid" },
  stripeSessionId: { type: String }, // Store Stripe session ID for payment verification
});

orderSchema.pre("save", async function (next) {
  if (!this.orderId) {
    // Generate a collision-resistant order id
    const ts = Date.now();
    const rand = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    this.orderId = `ORD-${ts}-${rand}`;
  }
  next();
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
