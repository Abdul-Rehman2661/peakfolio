import mongoose from "mongoose";

const customStatSchema = new mongoose.Schema(
  {
    label: String,
    value: mongoose.Schema.Types.Mixed,
  },
  { _id: false }
);

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    importantDetails: {
      type: String,
      required: false, 
    },
    completionDetails: {
      type: String,
      required: false, 
    },
    important: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    completionDate: Date,
    privateNotes: String,
    customStats: [customStatSchema],
    attachments: [{ type: String }],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Achievement", achievementSchema);