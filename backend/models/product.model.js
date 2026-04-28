import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },         
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" }, 
  price: { type: Number, required: true },
  description: { type: String },
  stock: { type: Number, default: 0 },
  images: [{ type: String }],
  
  // Vehicle Reference (NEW)
  vehicle: {
    vehicleId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Vehicle",
      required: true 
    },
    submodelId: { 
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    year: { 
      type: Number, 
      required: true 
    }
  },
  
  // Optional: Keep brand for quick filtering (denormalized)
  brand: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Brand" 
  },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for faster queries
productSchema.index({ "vehicle.vehicleId": 1, "vehicle.year": 1 });
productSchema.index({ brand: 1 });

export default mongoose.model("Product", productSchema);