import Product from "../models/product.model.js";
import Brand from "../models/brand.model.js";
import Category from "../models/category.model.js";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import Ad from "../models/ads.model.js";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import Vehicle from "../models/vehicle.model.js";


dotenv.config();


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
    const { name, category, price, description, stock, images, vehicle } = req.body;

    if (!name || !category || !price || !vehicle) {
      return res.status(400).json({ 
        message: "Name, category, price, and vehicle are required" 
      });
    }

    const { vehicleId, submodelId, year } = vehicle;
    if (!vehicleId || !submodelId || !year) {
      return res.status(400).json({ 
        message: "Vehicle must include vehicleId, submodelId, and year" 
      });
    }

    const vehicleDoc = await Vehicle.findById(vehicleId);
    if (!vehicleDoc) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const submodel = vehicleDoc.submodels.find(
      (sm) => sm._id.toString() === submodelId
    );
    if (!submodel) {
      return res.status(404).json({ message: "Submodel not found in vehicle" });
    }

    if (!submodel.years.includes(year)) {
      return res.status(400).json({ 
        message: `Year ${year} not available for this submodel` 
      });
    }

    const newProduct = new Product({
      name,
      category,
      price,
      description,
      stock,
      images,
      vehicle: {
        vehicleId,
        submodelId,
        year,
      },
      brand: vehicleDoc.brand, 
    });

    await newProduct.save();
    await newProduct.populate("category vehicle.vehicleId brand");
    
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

const escapeRegex = (value) =>
  String(value)
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


// Get products by brand with optional search and category filter
export const getFilteredProducts = async (req, res) => {
  try {
    const brandName = req.query.brand || req.params.brandName || undefined;
    const {
      q,
      category,
      model: modelQuery,
      submodel: submodelQuery,
      year: yearQuery,
    } = req.query;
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

    let matchingVehicleIds = null;
    let matchingSubmodelIds = null;

    if (modelQuery) {
      const safeModel = escapeRegex(modelQuery);
      const vehicleMatches = await Vehicle.find(
        brand
          ? {
              brand: brand._id,
              modelName: new RegExp(`^${safeModel}$`, "i"),
            }
          : {
              modelName: new RegExp(`^${safeModel}$`, "i"),
            }
      )
        .select("_id submodels")
        .lean();

      matchingVehicleIds = vehicleMatches.map((item) => item._id);

      if (submodelQuery) {
        const safeSubmodel = escapeRegex(submodelQuery);
        matchingSubmodelIds = vehicleMatches.flatMap((vehicle) =>
          (vehicle.submodels || [])
            .filter((submodel) =>
              new RegExp(`^${safeSubmodel}$`, "i").test(submodel.submodelName)
            )
            .map((submodel) => submodel._id)
        );
      }
    } else if (submodelQuery) {
      const safeSubmodel = escapeRegex(submodelQuery);
      const vehicleMatches = await Vehicle.find(
        brand
          ? { brand: brand._id }
          : {}
      )
        .select("_id submodels")
        .lean();

      matchingVehicleIds = vehicleMatches.map((item) => item._id);
      matchingSubmodelIds = vehicleMatches.flatMap((vehicle) =>
        (vehicle.submodels || [])
          .filter((submodel) =>
            new RegExp(`^${safeSubmodel}$`, "i").test(submodel.submodelName)
          )
          .map((submodel) => submodel._id)
      );
    }

    if (matchingVehicleIds && matchingVehicleIds.length) {
      conditions["vehicle.vehicleId"] = { $in: matchingVehicleIds };
    }

    if (matchingSubmodelIds && matchingSubmodelIds.length) {
      conditions["vehicle.submodelId"] = { $in: matchingSubmodelIds };
    }

    if (q) {
      const tokens = String(q)
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      if (tokens.length) {
        const searchClauses = await Promise.all(
          tokens.map(async (token) => {
            const safeToken = escapeRegex(token);
            const tokenRegex = new RegExp(safeToken, "i");
            const [matchingBrands, matchingCategories] = await Promise.all([
              Brand.find({
                $or: [{ name: tokenRegex }, { slug: token.toLowerCase() }],
              })
                .select("_id")
                .lean(),
              Category.find({ name: tokenRegex }).select("_id").lean(),
            ]);

            const orConditions = [
              { name: tokenRegex },
              { description: tokenRegex },
            ];

            if (/^\d{4}$/.test(token)) {
              orConditions.push({ "vehicle.year": parseInt(token, 10) });
            }

            if (matchingBrands.length) {
              orConditions.push({
                brand: { $in: matchingBrands.map((item) => item._id) },
              });
            }

            if (matchingCategories.length) {
              orConditions.push({
                category: { $in: matchingCategories.map((item) => item._id) },
              });
            }

            return { $or: orConditions };
          })
        );

        conditions.$and = searchClauses;
      }
    }
    if (category) {
      const cat = await Category.findOne({
        name: new RegExp(
          `^${escapeRegex(category)}$`,
          "i"
        ),
      });
      if (cat) conditions.category = cat._id;
    }
    // Optional year filter (number equality)
    if (yearQuery) {
      const y = parseInt(yearQuery, 10);
      if (!Number.isNaN(y)) {
        conditions["vehicle.year"] = y;
      }
    }

    const total = await Product.countDocuments(conditions);
    const products = await Product.find(conditions)
      .populate("brand category vehicle.vehicleId")
      .skip(skip)
      .limit(limit)
      .exec();

    const pages = Math.ceil(total / limit) || 1;
    res.json({ products, total, page, pages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update a product by id
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "Product id is required" });

    const updates = {};
    const allowed = ["name", "price", "stock", "category", "description", "images", "vehicle"];
    
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === "vehicle") {
          // Validate vehicle if being updated
          const { vehicleId, submodelId, year } = req.body.vehicle;
          const vehicleDoc = await Vehicle.findById(vehicleId);
          if (!vehicleDoc) {
            return res.status(404).json({ message: "Vehicle not found" });
          }
          const submodel = vehicleDoc.submodels.find(
            (sm) => sm._id.toString() === submodelId
          );
          if (!submodel || !submodel.years.includes(year)) {
            return res.status(400).json({ message: "Invalid vehicle/submodel/year combination" });
          }
        }
        updates[key] = req.body[key];
      }
    }

    // Remove old fields
    updates.$unset = { model: 1, year: 1 };

    const updated = await Product.findByIdAndUpdate(id, updates, { new: true })
      .populate("category vehicle.vehicleId brand");
    if (!updated) return res.status(404).json({ message: "Product not found" });
    return res.json(updated);
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({ error: "Failed to update product" });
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