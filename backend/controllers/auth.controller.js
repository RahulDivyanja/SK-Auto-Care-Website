import Product from "../models/product.model.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Order from "../models/order.model.js";
import Stripe from "stripe";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import Ad from "../models/ads.model.js";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import { sendEmail } from "../services/emailService.js";
import { orderConfirmationTemplate } from "../templates/emailTemplates.js";

dotenv.config();

// Lazily instantiate Stripe so missing env doesn't crash the app at import time.
let _stripeClient = null;
function getStripe() {
  if (_stripeClient) return _stripeClient;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Set STRIPE_SECRET_KEY in backend/.env or environment"
    );
  }
  _stripeClient = new Stripe(key);
  return _stripeClient;
}

// Helper: validate and normalize image URLs for Stripe.
function sanitizeImageUrl(url) {
  if (!url || typeof url !== "string") return null;
  // Trim whitespace
  const trimmed = url.trim();
  if (trimmed.length === 0) return null;
  // Reject data URLs and non-http(s) schemes
  if (/^data:/i.test(trimmed)) return null;
  try {
    const u = new URL(trimmed, "http://example.com");
    // Ensure absolute http(s) URL
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    // Stripe requires URLs <= 2048 characters
    if (trimmed.length > 2048) return null;
    return u.href;
  } catch (err) {
    return null;
  }
}

// Add brand
export const addBrand = async (req, res) => {
  try {
    const { name, logo } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Brand name is required" });
    }
    const newBrand = new Brand({ name, logo });
    await newBrand.save();
    res.status(201).json(newBrand);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add single category
export const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: " Category name is required" });
    }
    const newCategory = new Category({ name, description });
    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add multiple categories
export const addMultipleCategories = async (req, res) => {
  try {
    const { categories } = req.body;

    if (!Array.isArray(categories) || categories.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one category is required" });
    }

    // Check for missing names
    const invalid = categories.find((cat) => !cat.name);
    if (invalid) {
      return res
        .status(400)
        .json({ message: "Each category must have a name" });
    }

    // Insert all categories at once
    const newCategories = await Category.insertMany(categories);

    res.status(201).json(newCategories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addProduct = async (req, res) => {
  try {
    const { name, brand, category, price, description, stock, images } =
      req.body;

    if (!name || !brand || !category || !price) {
      return res
        .status(400)
        .json({ message: "Name, brand, category, and price are required" });
    }
    const newProduct = new Product({
      name,
      brand,
      category,
      price,
      description,
      stock,
      images,
    });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get categories (list)
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    return res.status(200).json({
      categories,
      total: categories.length,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get brands (list)
export const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find().sort({ name: 1 }).lean();
    return res.status(200).json({
      brands,
      total: brands.length,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};  


// Get products by brand with optional search and category filter
export const getFilteredProducts = async (req, res) => {
  try {
    const brandName = req.query.brand || req.params.brandName || undefined;
    const { q, category } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 20, 1);
    const skip = (page - 1) * limit;

    // brand lookup (robust)
    let brand = null;
    if (brandName) {
      const normalized = String(brandName).trim();
      brand = await Brand.findOne({
        $or: [
          { slug: normalized.toLowerCase() },
          {
            name: new RegExp(
              `^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
              "i"
            ),
          },
        ],
      });
      if (!brand) return res.status(404).json({ message: "Brand not found" });
    }

    const conditions = {};
    if (brand) conditions.brand = brand._id;
    if (q) {
      const safe = String(q)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      conditions.name = new RegExp(safe, "i");
    }
    if (category) {
      const cat = await Category.findOne({
        name: new RegExp(
          `^${String(category)
            .trim()
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i"
        ),
      });
      if (cat) conditions.category = cat._id;
    }

    const total = await Product.countDocuments(conditions);
    const products = await Product.find(conditions)
      .populate("brand category")
      .skip(skip)
      .limit(limit)
      .exec();

    const pages = Math.ceil(total / limit) || 1;
    res.json({ products, total, page, pages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const stripePayment = async (req, res) => {
  try {
    const { product, quantity: rawQuantity } = req.body;
    const quantity = Math.max(1, Math.min(parseInt(rawQuantity, 10) || 1, 100));
    const stripe = getStripe();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    if (!process.env.FRONTEND_URL) {
      console.warn("FRONTEND_URL not set; using http://localhost:5173 for success/cancel URLs");
    }

    // sanitize images: strip invalid/too-long URLs
    const images = Array.isArray(product?.images)
      ? product.images
      : [product?.image];
    const sanitizedImages = (images || [])
      .map(sanitizeImageUrl)
      .filter(Boolean)
      .slice(0, 8);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: product.name,
              description: product.description,
              images: sanitizedImages,
            },
            unit_amount: Math.round(product.price * 100),
          },
          quantity,
        },
      ],
      success_url: `${frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ error: "Payment failed" });
  }
};
export const verifyStripeSession = async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id)
      return res.status(400).json({ error: "session_id is required" });

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent"],
    });

    const paid = session.payment_status === "paid";

    if (paid) {
      try {
        // Try to find existing order by stripeSessionId
        let order = await Order.findOne({ stripeSessionId: session_id });

        // If no order found, create one from Stripe session data
        if (!order) {
          const customerEmail = session.customer_details?.email;
          const customerName = session.customer_details?.name || "Customer";
          const address = [
            session.customer_details?.address?.line1,
            session.customer_details?.address?.city,
            session.customer_details?.address?.state,
            session.customer_details?.address?.postal_code,
          ]
            .filter(Boolean)
            .join(", ");

          order = await Order.create({
            userName: customerName,
            userEmail: customerEmail,
            address: address || "N/A",
            mobile: session.customer_details?.phone || "N/A",
            productList: [],
            totalAmount: session.amount_total / 100,
            paymentStatus: "paid",
            status: "confirmed",
            stripeSessionId: session_id,
          });
          console.log("Order created from Stripe session:", order._id);
        } else {
          // Update existing order
          order.paymentStatus = "paid";
          order.status = "confirmed";
          await order.save();
          console.log("Order updated:", order._id);
        }

        // Send confirmation email with order object (not session)
        if (order.userEmail) {
          const { subject, htmlContent, textContent } = orderConfirmationTemplate(order);
          const emailResult = await sendEmail(
            order.userEmail,
            subject,
            htmlContent,
            textContent
          );
          console.log("Order confirmation email sent:", emailResult);
        } else {
          console.warn("Order confirmation email skipped: missing userEmail");
        }
      } catch (emailError) {
        console.error("Error sending order confirmation email:", emailError);
        // Don't fail payment verification if email fails
      }
    }

    return res.json({
      paid,
      amount_total: session.amount_total,
      currency: session.currency,
      payment_intent_status: session.payment_intent?.status || null,
      id: session.id,
    });
  } catch (err) {
    console.error("Verify session error:", err);
    return res.status(500).json({ error: "Failed to verify payment session" });
  }
};
export const createOrder = async (req, res) => {
  try {
    const { userName, userEmail, address, mobile, productList, totalAmount } =
      req.body;
    if (
      !userName ||
      !userEmail ||
      !address ||
      !mobile ||
      !productList ||
      !totalAmount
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

// Delete a product by id
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "Product id is required" });
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    return res.json({ ok: true, id });
  } catch (error) {
    console.error("Error deleting product:", error);
    return res.status(500).json({ error: "Failed to delete product" });
  }
};

// Login function to generate JWT token
export const Login = async (req,res) => {
  const { username, password } = req.body;

  if(username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // include admin role flag in token payload
  const token = jwt.sign({ username, role: 'admin', isAdmin: true }, process.env.JWT_SECRET, { expiresIn: '1h' });

  // set cookie name `access_token` to be consistent and only secure in production
  res.cookie("access_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: "strict",
    maxAge: 3600000, // 1 hour
  });

  res.json({ message: "Login successful", token });
}

export const uploadAd = async (req, res) => {
  try {
    // expect file in field named 'adImage'
    if (!req.file) {
      console.error("uploadAd: no req.file - request headers:", req.headers["content-type"] || req.headers);
      console.error("uploadAd: req.body:", req.body);
      return res.status(400).json({ message: "Image file is required" });
    }

    // log helpful file metadata for debugging
    console.log("uploadAd: received file:", {
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      hasBuffer: !!req.file.buffer,
      path: req.file.path || null,
    });
    console.log("uploadAd: req.body:", req.body);

    let result = null;

    try {
      // multer memoryStorage -> req.file.buffer (preferred)
      if (req.file.buffer) {
        result = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream({ folder: "ads" }, (error, uploaded) => {
            if (error) {
              console.error("cloudinary upload_stream error:", error);
              return reject(error);
            }
            resolve(uploaded);
          });
          streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
        });
      } else if (req.file.path) {
        // multer diskStorage -> req.file.path
        result = await cloudinary.uploader.upload(req.file.path, { folder: "ads" });
      } else {
        console.error("uploadAd: unsupported upload format for file:", req.file);
        return res.status(400).json({ message: "Unsupported upload format" });
      }
    } catch (uploadErr) {
      console.error("uploadAd: cloudinary upload failed:", uploadErr);
      return res.status(500).json({ message: "Image upload failed", error: uploadErr.message });
    }

    if (!result || (!result.secure_url && !result.url)) {
      console.error("uploadAd: cloudinary returned invalid result:", result);
      return res.status(500).json({ message: "Invalid upload result from Cloudinary" });
    }

    const newAd = await Ad.create({
      title: req.body.title || "",
      // match schema field name 'linkUrl'
      linkUrl: req.body.link || req.body.linkUrl || "",
      imageUrl: result.secure_url || result.url,
      publicId: result.public_id,
      isActive: req.body.active === "false" ? false : true,
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
      endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
    });

    res.status(201).json({ message: "Ad uploaded successfully", ad: newAd });
  } catch (error) {
    console.error("uploadAd unexpected error:", error);
    res.status(500).json({ error: error.message || "Server error" });
  }
};

export const getAds = async (req, res) => {
  try {
    const ads = await Ad.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      ads,
    });
  } catch (error) {
     res.status(500).json({ message: "Server error", error: error.message })
  }
}

export const deleteAd = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "Ad id is required" });
    const deleted = await Ad.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Ad not found" });
    return res.json({ ok: true, id });
  } catch (error) {
    console.error("Error deleting ad:", error);
    return res.status(500).json({ error: "Failed to delete ad" });
  }
}

// Simple cloudinary credential check (non-destructive)
export const cloudinaryCheck = async (req, res) => {
  try {
    // attempt to list a small number of resources to validate credentials
    const info = await cloudinary.api.resources({ max_results: 1 });
    return res.json({ ok: true, total_count: info.total_count ?? info.resources.length });
  } catch (err) {
    console.error("cloudinaryCheck failed:", err);
    return res.status(500).json({ ok: false, message: err.message || "Cloudinary error" });
  }
};