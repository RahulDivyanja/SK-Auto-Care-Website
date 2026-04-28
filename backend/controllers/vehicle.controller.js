import Vehicle from "../models/vehicle.model.js";
import Brand from "../models/brand.model.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// ═══════════════════════════════════════════════════════
// PUBLIC - CASCADING DROPDOWN ENDPOINTS
// ═══════════════════════════════════════════════════════

// Get all brands
export const getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.find({});
    res.status(200).json(brands);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all models for a specific brand
export const getModelsByBrand = async (req, res) => {
  try {
    const { brandId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(brandId)) {
      return res.status(400).json({ message: "Invalid brand ID" });
    }

    const vehicles = await Vehicle.find({ brand: brandId }).select(
      "modelName _id"
    );

    if (!vehicles || vehicles.length === 0) {
      return res.status(200).json([]);
    }

    res.status(200).json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all submodels for a specific model
export const getSubmodelsByModel = async (req, res) => {
  try {
    const { vehicleId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findById(vehicleId).select("submodels");

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    res.status(200).json(vehicle.submodels || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all years for a specific submodel
export const getYearsBySubmodel = async (req, res) => {
  try {
    const { vehicleId, submodelId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findById(vehicleId);

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const submodel = vehicle.submodels.find(
      (sm) => sm._id.toString() === submodelId
    );

    if (!submodel) {
      return res.status(404).json({ message: "Submodel not found" });
    }

    res.status(200).json(submodel.years || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ═══════════════════════════════════════════════════════
// ADMIN - VEHICLE MANAGEMENT ENDPOINTS
// ═══════════════════════════════════════════════════════

// Get all vehicles
export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({}).populate("brand", "name");
    res.status(200).json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new vehicle
export const createVehicle = async (req, res) => {
  try {
    const { brand, modelName, submodels } = req.body;

    // Validation
    if (!brand || !modelName) {
      return res
        .status(400)
        .json({ message: "Brand and model name are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(brand)) {
      return res.status(400).json({ message: "Invalid brand ID" });
    }

    // Check if brand exists
    const brandExists = await Brand.findById(brand);
    if (!brandExists) {
      return res.status(404).json({ message: "Brand not found" });
    }

    // Check if model already exists for this brand
    const existingVehicle = await Vehicle.findOne({ brand, modelName });
    if (existingVehicle) {
      return res.status(400).json({
        message: `Model "${modelName}" already exists for this brand`,
      });
    }

    const newVehicle = new Vehicle({
      brand,
      modelName,
      submodels: submodels || [],
    });

    await newVehicle.save();
    await newVehicle.populate("brand", "name");

    res.status(201).json({
      message: "Vehicle created successfully",
      vehicle: newVehicle,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update vehicle
export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand, modelName, submodels } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    // If brand is being updated, validate it
    if (brand && !mongoose.Types.ObjectId.isValid(brand)) {
      return res.status(400).json({ message: "Invalid brand ID" });
    }

    if (brand) {
      const brandExists = await Brand.findById(brand);
      if (!brandExists) {
        return res.status(404).json({ message: "Brand not found" });
      }
    }

    // Update fields
    if (brand) vehicle.brand = brand;
    if (modelName) vehicle.modelName = modelName;
    if (submodels) vehicle.submodels = submodels;
    vehicle.updatedAt = new Date();

    await vehicle.save();
    await vehicle.populate("brand", "name");

    res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add submodel to vehicle
export const addSubmodel = async (req, res) => {
  try {
    const { id } = req.params;
    const { submodelName, years } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    if (!submodelName) {
      return res.status(400).json({ message: "Submodel name is required" });
    }

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    // Check if submodel already exists
    const exists = vehicle.submodels.some(
      (sm) => sm.submodelName.toLowerCase() === submodelName.toLowerCase()
    );
    if (exists) {
      return res
        .status(400)
        .json({ message: `Submodel "${submodelName}" already exists` });
    }

    vehicle.submodels.push({
      submodelName,
      years: years || [],
    });

    vehicle.updatedAt = new Date();
    await vehicle.save();
    await vehicle.populate("brand", "name");

    res.status(200).json({
      message: "Submodel added successfully",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update submodel
export const updateSubmodel = async (req, res) => {
  try {
    const { id, submodelId } = req.params;
    const { submodelName, years } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const submodel = vehicle.submodels.find(
      (sm) => sm._id.toString() === submodelId
    );
    if (!submodel) {
      return res.status(404).json({ message: "Submodel not found" });
    }

    if (submodelName) submodel.submodelName = submodelName;
    if (years) submodel.years = years;

    vehicle.updatedAt = new Date();
    await vehicle.save();
    await vehicle.populate("brand", "name");

    res.status(200).json({
      message: "Submodel updated successfully",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete submodel
export const deleteSubmodel = async (req, res) => {
  try {
    const { id, submodelId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const submodelIndex = vehicle.submodels.findIndex(
      (sm) => sm._id.toString() === submodelId
    );
    if (submodelIndex === -1) {
      return res.status(404).json({ message: "Submodel not found" });
    }

    vehicle.submodels.splice(submodelIndex, 1);
    vehicle.updatedAt = new Date();
    await vehicle.save();
    await vehicle.populate("brand", "name");

    res.status(200).json({
      message: "Submodel deleted successfully",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete vehicle
export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid vehicle ID" });
    }

    const vehicle = await Vehicle.findByIdAndDelete(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};