import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    location: {
      type: String,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
    },
    password: {
      type: String,
      required: true,
    },
    showActivity: {
      type: Boolean,
      default: true, 
    },
    resume: {
      type: String,
    },
    profileImage: {
      type: String,
    },
    darkMode: {
      type: Boolean,
      default: false, 
    },
    categories: {
      type: [String], 
    },
    statistics: {
      type: [String], 
    },
    primaryColor: {
      type: String, 
    },
    secondaryColor: {
      type: String, 
    },
    notifications: {
      achievementsReminders: {
        type: Boolean,
        default: true, 
      },
      goalDeadlines: {
        type: Boolean,
        default: true, 
      },
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);
export default User;