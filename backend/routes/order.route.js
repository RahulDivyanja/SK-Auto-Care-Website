import express from "express";
import {
  createOrder,
  updateOrder,
  listOrders,
} from "../controllers/order.controller.js";
import { verifyAdmin, verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/orders/place-order", createOrder);
router.get("/orders", verifyAdmin, listOrders);
router.patch("/orders/:orderId", verifyAdmin, updateOrder);

export default router;
