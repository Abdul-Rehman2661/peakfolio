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
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
    },
    description: {
      type: String,
    },
    important: {
      type: Boolean,
      default: false,
    },
    isCompleted: { type: Boolean, default: false },
    completionDate: { type: Date },
    privateNotes: {
      type: String,
    },
    customStats: [customStatSchema],
    attachments: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Achievement", achievementSchema);
