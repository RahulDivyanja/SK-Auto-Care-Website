import express from "express";
import multer from "multer";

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
  Login,
  uploadAd,
  getAds,
  deleteAd,
  cloudinaryCheck,
} from "../controllers/auth.controller.js";
import { verifyAdmin,verifyToken } from "../middleware/verifyToken.js";
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
router.get("/brands/:brandName", getFilteredProducts);
router.get("/products", getFilteredProducts);
router.post("/brands", verifyAdmin, addBrand);
router.post("/categories", verifyAdmin, addCategory);
router.post("/categories/multiple", verifyAdmin, addMultipleCategories);
router.get("/categories", getCategories);
router.get("/brands", getBrands);
router.post("/product", verifyAdmin, addProduct);
router.delete("/product/:id", verifyAdmin, deleteProduct);
router.post("/payments/create-checkout-session", stripePayment);
router.get("/payments/verify", verifyStripeSession);
router.post("/orders/place-order", createOrder);
router.get("/orders", verifyAdmin, listOrders);
router.patch("/orders/:orderId", verifyAdmin, updateOrder);
router.get("/check", verifyToken, (req, res) => {
  res.status(200).json({ message: "Token is valid", admin: req.admin });
});
router.post("/login", Login);
router.post("/ads", verifyAdmin, upload.single("adImage"), uploadAd);
router.get("/ads", getAds);
router.delete("/ads/:id", verifyAdmin, deleteAd);

// diagnostic endpoint (no auth) to verify Cloudinary credentials
router.get("/cloudinary-check", cloudinaryCheck);

export default router;
