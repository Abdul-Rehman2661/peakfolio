import User from "../models/user.model.js";
import { userUpdateSchema } from "../validation/auth.validation.js";
import { imagekit } from "../utilities/imagekit.js";
import { addActivity } from "./recentActivity.service.js";
import fs from "fs";
import bcrypt from "bcrypt";
import path from "path";

export const createUser = async (userData) => {
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const newUser = new User({ ...userData, password: hashedPassword });
  return await newUser.save();
};

export const getAllUsersService = async () => {
  return await User.find().select("-password");
}

export const getLoggedInUserService = async (userId) => {
  if (!userId) return null;
  return await User.findById(userId).select("-password").populate("cards").populate("categories");
};

export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const findUserById = async (id) => {
  return await User.findById(id);
};

export const findUserWithCardsByEmail = async (email) => {
  return await User.findOne({ email }).populate("defaultCard cards");
};

export const findUserWithCardsById = async (id) => {
  return await User.findById(id).populate("defaultCard cards");
};

export const updateUserData = async (userId, updates, file) => {
  const user = await findUserById(userId);
  if (!user) return null;
  const { error, value: validUpdates } = userUpdateSchema.validate(updates);
  if (error) throw error;
  for (const key in validUpdates) {
    if (key === "notifications") {
      for (const notifKey in validUpdates.notifications) {
        user.notifications[notifKey] = validUpdates.notifications[notifKey];
      }
    } else {
      user[key] = validUpdates[key];
    }
  }

  if (file) {
    const filePath = file.path;

    try {
      const uploadDir = path.dirname(filePath);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const imageBuffer = fs.readFileSync(filePath);

      const uploaded = await imagekit.upload({
        file: imageBuffer,
        fileName: `${user._id}_profile.jpg`,
        folder: "/todoApp/users",
      });

      user.profileImage = uploaded.url;

      const resumeFile = file?.resume?.[0];
  if (resumeFile) {
    const uploaded = await uploadFileToImageKit(resumeFile, `${user._id}_resume${path.extname(resumeFile.originalname)}`, "/todoApp/users/resumes");
    user.resume = uploaded.url;
  }
    

      try {
        fs.unlinkSync(filePath);
      } catch (unlinkErr) {
        console.error(" Failed to delete local image:", unlinkErr.message);
      }
    } catch (err) {
      console.error(" Error handling uploaded file:", err.message);
      throw err;
    }
  }

  await user.save();

  await addActivity(userId, "Profile Updated", "You updated your profile information.");

  return await findUserWithCardsById(userId);
};
