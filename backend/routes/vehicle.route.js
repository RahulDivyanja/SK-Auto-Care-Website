import express from "express";
import {
  // Public routes
  getAllBrands,
  getModelsByBrand,
  getSubmodelsByModel,
  getYearsBySubmodel,
  // Admin routes
  getAllVehicles,
  createVehicle,
  updateVehicle,
  addSubmodel,
  updateSubmodel,
  deleteSubmodel,
  deleteVehicle,
} from "../controllers/vehicle.controller.js";
import { verifyAdmin } from "../middleware/verifyToken.js";

const router = express.Router();

// ═══════════════════════════════════════════════════════
// PUBLIC - CASCADING DROPDOWN ROUTES
// ═══════════════════════════════════════════════════════

// Get all brands
router.get("/brands", getAllBrands);

// Get all models for a specific brand
router.get("/brands/:brandId/models", getModelsByBrand);

// Get all submodels for a specific model
router.get("/vehicles/:vehicleId/submodels", getSubmodelsByModel);

// Get all years for a specific submodel
router.get("/vehicles/:vehicleId/submodels/:submodelId/years", getYearsBySubmodel);

// ═══════════════════════════════════════════════════════
// ADMIN - VEHICLE MANAGEMENT ROUTES
// ═══════════════════════════════════════════════════════

// Get all vehicles
router.get("/admin/vehicles", verifyAdmin, getAllVehicles);

// Create new vehicle
router.post("/admin/vehicles", verifyAdmin, createVehicle);

// Update vehicle
router.put("/admin/vehicles/:id", verifyAdmin, updateVehicle);

// Add submodel to vehicle
router.post("/admin/vehicles/:id/submodels", verifyAdmin, addSubmodel);

// Update submodel
router.put("/admin/vehicles/:id/submodels/:submodelId", verifyAdmin, updateSubmodel);

// Delete submodel
router.delete("/admin/vehicles/:id/submodels/:submodelId", verifyAdmin, deleteSubmodel);

// Delete vehicle
router.delete("/admin/vehicles/:id", verifyAdmin, deleteVehicle);

export default router;