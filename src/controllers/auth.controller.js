import bcrypt from "bcrypt"
import User from "../models/user.model.js";
import {generateToken} from "../config/jwt.js"

export const signup = async (req, res) => {
  const { email, fullName, password, location, description, phone, resume, profileImage } = req.body;
  try {
    if (!email || !fullName || !password) {
      return res.status(400).json({ message: "All Feild are required!" });
    }

    if (password < 6) {
      return res.status(400).json({ message: "password must be length of 6" });
    }

    const user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "Email Already Exist" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      email,
      fullName,
      location,
      description,
      phone,
      resume,
      profileImage, 
      password: hashedPassword,
    });
    if (newUser) {
      generateToken(newUser._id, newUser.role, res);

      await newUser.save();

      return res.status(201).json({
        _id: newUser._id,
        email: newUser.email,
        fullName: newUser.fullName,
      });
    } else {
      return res.status(400).json({ message: "Invalid user" });
    }
  } catch (err) {
    console.log("Error in signup controller", err.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    generateToken(user._id, user.role, res);


    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
    });
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      fullName,
      description,
      phone,
      location,
      showActivity,
      profileImage,
    } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (fullName) user.fullName = fullName;
    if (description) user.description = description;
    if (phone) user.phone = phone;
    if (location) user.location = location;
    if (showActivity !== undefined) user.showActivity = showActivity === "true" || showActivity === true;
    if (profileImage) user.profileImage = profileImage;

    if (req.file) {
      user.resume = req.file.filename;
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });

  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};


export const updateUserSettings = async (req, res) => {
  const userId = req.user.userId;

  console.log("Updating settings for user:", userId);

  const {
    darkMode,
    categories,
    statistics,
    primaryColor,
    secondaryColor,
    notifications,
  } = req.body;

  try {
    const updatedFields = {};

    if (typeof darkMode === "boolean") updatedFields.darkMode = darkMode;
    if (Array.isArray(categories)) updatedFields.categories = categories;
    if (Array.isArray(statistics)) updatedFields.statistics = statistics;
    if (typeof primaryColor === "string") updatedFields.primaryColor = primaryColor;
    if (typeof secondaryColor === "string") updatedFields.secondaryColor = secondaryColor;

    if (notifications) {
      if (typeof notifications.achievementsReminders === "boolean") {
        updatedFields["notifications.achievementsReminders"] = notifications.achievementsReminders;
      }
      if (typeof notifications.goalDeadlines === "boolean") {
        updatedFields["notifications.goalDeadlines"] = notifications.goalDeadlines;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updatedFields },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Settings updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Error updating settings:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


