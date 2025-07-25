// models/resume.model.js
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    fileId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    originalFileName: {
      type: String,
    },
    convertedFilePath: {
      type: String, // e.g., "uploads/converted/<fileId>.pdf"
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    paymentIntentId: {
      type: String,
    },
    convertedAt: {
      type: Date,
    },
    amountPaid: { type: Number, default: 0 },
    paidAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

export default mongoose.model("Resume", resumeSchema);
