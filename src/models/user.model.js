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

    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },

    ],
    PremiumFeature: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PremiumFeature",
      },
    ],
    selectedPackage: {
      type: String, 
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false, 
    },
    packageExpireyDate: {
      type: Date,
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
    backgroundImage: {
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
    stripeCustomerId: String, 
    cards: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Card' }],
    defaultCard: { type: mongoose.Schema.Types.ObjectId, ref: 'Card' },
  
    
    stripeCustomerId: {
      type: String,
    },
    
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);
export default User;