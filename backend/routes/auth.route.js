import express from "express";
import {
  getFilteredProducts,
  addBrand,
  addCategory,
  addMultipleCategories,
  addProduct,
  stripePayment,
  verifyStripeSession,
  createOrder,
  updateOrder,
  listOrders,
  deleteProduct,
  getCategories,
  getBrands,
} from "../controllers/auth.controller.js";
const router = express.Router();

router.get("/brands/:brandName", getFilteredProducts);
router.get("/products", getFilteredProducts);
router.post("/brands", addBrand);
router.post("/categories", addCategory);
router.post("/categories/multiple", addMultipleCategories);
router.get("/categories", getCategories);
router.get("/brands", getBrands);
router.post("/product", addProduct);
router.delete("/product/:id", deleteProduct);
router.post("/payments/create-checkout-session", stripePayment);
router.get("/payments/verify", verifyStripeSession);
router.post("/orders/place-order", createOrder);
router.get("/orders", listOrders);
router.patch("/orders/:orderId", updateOrder);

export default router;
