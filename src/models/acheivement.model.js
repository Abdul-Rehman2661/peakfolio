import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true },
  // ... other achievement fields ...
}, { timestamps: true });

// Middleware to handle achievement increments
achievementSchema.post('save', async function(doc) {
  try {
    const Category = mongoose.model('Category');
    
    await Category.updateMany(
      {
        name: { $regex: new RegExp(`^${doc.title}$`, 'i') },
        userId: doc.user
      },
      { $inc: { achievements: 1 } }
    );
    
  } catch (err) {
    console.error('Error updating category achievements:', err);
  }
});

export default mongoose.model('Achievement', achievementSchema);