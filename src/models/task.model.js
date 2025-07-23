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
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      default: "Uncategorized",
    },
    
    
    title: {
      type: String,
      required: true,
      enum: ["Career", "Education", "Travel", "Health", "Finance", "Other"], 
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
      enum: ['pending', 'complete'],
      default: 'Pending',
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

const Task = mongoose.model("Task", taskSchema);
export default Task;
