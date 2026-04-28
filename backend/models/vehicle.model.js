import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  brand: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Brand", 
    required: true 
  },
  modelName: { 
    type: String, 
    required: true 
  },
  submodels: [
    {
      submodelName: { 
        type: String, 
        required: true 
      },
      years: [{ 
        type: Number 
      }]
    }
  ],
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

export default mongoose.model("Vehicle", vehicleSchema);