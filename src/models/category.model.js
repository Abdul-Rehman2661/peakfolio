import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  goals: {
    type: Number,
    default: 0,
  },
  achievements: {
    type: Number,
    default: 0,
  },
  isDefault: {
    type: Boolean,
    default: false, 
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
}, { timestamps: true });

export default mongoose.model("Category", categorySchema);