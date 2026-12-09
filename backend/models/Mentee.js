import mongoose from "mongoose";

const menteeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  branch: { type: String, required: true, uppercase: true, trim: true, index: true },
  semester: { type: Number, required: true, min: 1, max: 8 },
  projectType: { type: String, enum: ["Mini Project", "Community Project"], required: true },
  section: { type: String, trim: true, maxlength: 20, default: "" },
  teamNumber: { type: Number, required: true, min: 1, max: 999 },
  guide: { type: String, required: true, trim: true },
  coGuide: { type: String, trim: true, default: "" },
}, { timestamps: true });

menteeSchema.index({ branch: 1, guide: 1, semester: 1 });
export default mongoose.models.Mentee || mongoose.model("Mentee", menteeSchema);
