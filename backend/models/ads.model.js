import mongoose from "mongoose";

const adSchema = new mongoose.Schema({
    imageUrl: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    publicId: { type: String },
    linkUrl: { type: String },
    createdAt: { type: Date, default: Date.now },
    startDate: { type: Date },
    endDate: { type: Date },

})
export default mongoose.model("Ad", adSchema);