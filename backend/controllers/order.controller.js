import Order from "../models/order.model.js";
import dotenv from "dotenv";
dotenv.config();

export const createOrder = async (req, res) => {
  try {
    const {
      userName,
      userEmail,
      address,
      mobile,
      productList,
      totalAmount,
      stripeSessionId,
    } = req.body;
    if (
      !userName ||
      !userEmail ||
      !address ||
      !mobile ||
      !productList ||
      !totalAmount ||
      !stripeSessionId
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (typeof productList === "string") {
      try {
        productList = JSON.parse(productList);
      } catch {
        return res
          .status(400)
          .json({ message: "productList must be an array or JSON string" });
      }
    }
    if (!Array.isArray(productList)) {
      return res.status(400).json({ message: "productList must be an array" });
    }

    const newOrder = new Order({
      userName,
      userEmail,
      address,
      mobile,
      productList,
      totalAmount,
      stripeSessionId,
    });
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ error: "Failed to place order" });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const orderId = req.params.orderId || req.body.orderId;
    if (!orderId) {
      return res.status(400).json({ message: "Order ID is required" });
    }
    const { status, paymentStatus } = req.body;
    const updates = {};
    if (typeof status === "string") updates.status = status;
    if (typeof paymentStatus === "string")
      updates.paymentStatus = paymentStatus;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }
    const updated = await Order.findByIdAndUpdate(orderId, updates, {
      new: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
};

// List orders with optional filters (email, status, paymentStatus) and pagination
export const listOrders = async (req, res) => {
  try {
    const {
      email,
      mobile,
      status,
      paymentStatus,
      q,
      page: rawPage,
      limit: rawLimit,
    } = req.query;

    const page = Math.max(parseInt(rawPage, 10) || 1, 1);
    const limit = Math.max(parseInt(rawLimit, 10) || 20, 1);
    const skip = (page - 1) * limit;

    const conditions = {};
    if (email) conditions.userEmail = new RegExp(String(email).trim(), "i");
    if (mobile) conditions.mobile = new RegExp(String(mobile).trim(), "i");
    if (status) conditions.status = String(status).trim();
    if (paymentStatus) conditions.paymentStatus = String(paymentStatus).trim();
    if (q) {
      const safe = String(q)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      Object.assign(conditions, {
        $or: [
          { userName: new RegExp(safe, "i") },
          { userEmail: new RegExp(safe, "i") },
          { mobile: new RegExp(safe, "i") },
          { orderId: new RegExp(safe, "i") },
        ],
      });
    }

    const total = await Order.countDocuments(conditions);
    const orders = await Order.find(conditions)
      .sort({ orderDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const pages = Math.ceil(total / limit) || 1;
    return res.json({ orders, total, page, pages });
  } catch (error) {
    console.error("Error listing orders:", error);
    return res.status(500).json({ error: "Failed to fetch orders" });
  }
};
