import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true },
  // ... other task fields ...
}, { timestamps: true });

// Middleware to handle goal increments
taskSchema.post('save', async function(doc) {
  try {
    const Category = mongoose.model('Category');
    
    // Find matching categories (case-insensitive)
    await Category.updateMany(
      {
        name: { $regex: new RegExp(`^${doc.title}$`, 'i') },
        userId: doc.user
      },
      { $inc: { goals: 1 } }
    );
    
  } catch (err) {
    console.error('Error updating category goals:', err);
  }
});

export default mongoose.model('Task', taskSchema);