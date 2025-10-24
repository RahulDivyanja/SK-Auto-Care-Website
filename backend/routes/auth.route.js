import express from "express";
import {
  getFilteredProducts,
  addBrand,
  addCategory,
  addMultipleCategories,
  addProduct,
  stripePayment,
  placeOrder,
  updateOrder,
} from "../controllers/auth.controller.js";
const router = express.Router();

router.get("/brands/:brandName", getFilteredProducts);
router.get("/products", getFilteredProducts); 
router.post("/brands", addBrand);
router.post("/categories", addCategory);
router.post("/categories/multiple", addMultipleCategories);
router.post("/product", addProduct);
router.post("/payments/create-checkout-session", stripePayment);
router.post("/orders/place-order", placeOrder);
router.put("/orders/update-order/:id", updateOrder);

export default router;
