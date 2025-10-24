import Product from "../models/product.model.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import Order from "../models/order.model.js";
import Stripe from "stripe";
import dotenv from "dotenv";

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
    const { product,  quantity: rawQuantity  } = req.body;
    const quantity = Math.max(1, Math.min(parseInt(rawQuantity, 10) || 1, 100));
    const stripe = getStripe();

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
      success_url: "http://192.168.8.164:5173/success",
      cancel_url: "http://192.168.8.164:5173/cancel",
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ error: "Payment failed" });
  }
};

export const placeOrder = async (req, res) => {
  try {
    const {userName,userEmail,address,mobile,productList,totalAmount} = req.body;
    if(!userName || !userEmail || !address || !mobile || !productList || !totalAmount){
      return res.status(400).json({message: "All fields are required"});
    }
    
    
    if (typeof productList === "string") {
      try {
        productList = JSON.parse(productList);
      } catch {
        return res.status(400).json({ message: "productList must be an array or JSON string" });
      }
    }
    if (!Array.isArray(productList)) {
      return res.status(400).json({ message: "productList must be an array" });
    }
    
    const newOrder = new Order({userName,userEmail,address,mobile,productList,totalAmount});
    await newOrder.save();
    res.status(201).json(newOrder);
    
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ error: "Failed to place order" });
  }
}
export const updateOrder = async (req,res) => {
  try {
    const {orderId,status,paymentStatus} = req.body;
    if(!orderId){
      return res.status(400).json({message: "Order ID is required"});
    }
    const order = await Order.findById(orderId);
    if(!order){
      return res.status(404).json({message: "Order not found"});
    }
    if(status){
      order.status = status;
    }
    if(paymentStatus){
      order.paymentStatus = paymentStatus;
    } 
    await order.save(); 
    res.status(200).json(order);
       

  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
}