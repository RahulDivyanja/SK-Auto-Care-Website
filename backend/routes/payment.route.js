import express from "express";
import {
  stripePayment,
  verifyStripeSession,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/payments/create-checkout-session", stripePayment);
router.get("/payments/verify", verifyStripeSession);

export default router;