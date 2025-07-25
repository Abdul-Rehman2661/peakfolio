import mongoose from "mongoose";

const customStatSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
});

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Additional fields
    category: {
      type: String,
      default: "Uncategorized",
    },
    isImportant: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
    },
    isCompleted: {
      type: String,
      enum: ["complete", "pending"],
      default: "pending",
    },
    privateNote: {
      type: String,
    },
    customStats: [customStatSchema],
    attachment: {
      type: String,
    },
  },
  { timestamps: true }
);

// Unmodified post-save hook
taskSchema.post("save", async function (doc) {
  try {
    const Category = mongoose.model("Category");

    await Category.updateMany(
      {
        name: { $regex: new RegExp(`^${doc.title}$`, "i") },
        userId: doc.user,
      },
      { $inc: { goals: 1 } }
    );
  } catch (err) {
    console.error("Error updating category goals:", err);
  }
});

export default mongoose.model("Task", taskSchema);
