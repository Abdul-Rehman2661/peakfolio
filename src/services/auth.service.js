import User from "../models/user.model.js";
import { userUpdateSchema } from "../validation/auth.validation.js";
import { imagekit } from "../utilities/imagekit.js";
import { addActivity } from "./recentActivity.service.js";
import fs from "fs";
import bcrypt from "bcrypt";
import path from "path";
import {uploadFileToImageKit} from "../controllers/auth.controller.js"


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

// export const updateUserData = async (user, updates, file) => {
 
//   const { error, value: validUpdates } = userUpdateSchema.validate(updates);
//   if (error) throw error;
//   for (const key in validUpdates) {
//     if (key === "notifications") {
//       for (const notifKey in validUpdates.notifications) {
//         user.notifications[notifKey] = validUpdates.notifications[notifKey];
//       }
//     } else {
//       user[key] = validUpdates[key];
//     }
//   }

//   if (file) {
//     if (file.profileImage?.[0]) {
//       const profileFile = file.profileImage[0];
//       const imageBuffer = fs.readFileSync(profileFile.path);
  
//       const uploadedProfile = await imagekit.upload({
//         file: imageBuffer,
//         fileName: `${user._id}_profile${path.extname(profileFile.originalname)}`,
//         folder: "/todoApp/users",
//       });
  
//       user.profileImage = uploadedProfile.url;
  
//       fs.unlinkSync(profileFile.path);
//     }
  
//     if (file.resume?.[0]) {
//       const resumeFile = file.resume[0];
//       const resumeBuffer = fs.readFileSync(resumeFile.path);
  
//       const uploadedResume = await imagekit.upload({
//         file: resumeBuffer,
//         fileName: `${user._id}_resume${path.extname(resumeFile.originalname)}`,
//         folder: "/todoApp/users/resumes",
//       });
  
//       user.resume = uploadedResume.url; 
  
//       fs.unlinkSync(resumeFile.path);
//     }

//     if (file.backgroundImage?.[0]) {
//       const backgroundFile = file.backgroundImage[0];
//       const backgroundBuffer = fs.readFileSync(backgroundFile.path);
  
//       const uploadedBackground = await imagekit.upload({
//         file: backgroundBuffer,
//         fileName: `${user._id}_background${path.extname(backgroundFile.originalname)}`,
//         folder: "/todoApp/users/backgrounds",
//       });
  
//       user.backgroundImage = uploadedBackground.url; 
  
//       fs.unlinkSync(backgroundFile.path);
//     }
//   }
  
  

//   await user.save();

//   await addActivity(user._id, "Profile Updated", "You updated your profile information.");

//   return await findUserWithCardsById(user._id);
// };

export const updateUserData = async (user, updates, file) => {
  const { error, value: validUpdates } = userUpdateSchema.validate(updates);
  if (error) throw error;

  for (const key in validUpdates) {
    if (key === "notifications") {
      for (const notifKey in validUpdates.notifications) {
        user.notifications[notifKey] = validUpdates.notifications[notifKey];
      }
    } else if (key === "password") {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(validUpdates.password, salt);
      user.password = hashedPassword;
    } else {
      user[key] = validUpdates[key];
    }
  }

  if (file) {
    // ✅ Profile Image Upload
    if (file.profileImage?.[0]) {
      const profileFile = file.profileImage[0];
      const imageBuffer = fs.readFileSync(profileFile.path);

      const uploadedProfile = await imagekit.upload({
        file: imageBuffer,
        fileName: `${user._id}_profile${path.extname(profileFile.originalname)}`,
        folder: "/todoApp/users",
      });

      user.profileImage = uploadedProfile.url;
      fs.unlinkSync(profileFile.path);
    }

    // ✅ Resume Upload
    if (file.resume?.[0]) {
      const resumeFile = file.resume[0];
      const resumeBuffer = fs.readFileSync(resumeFile.path);

      const uploadedResume = await imagekit.upload({
        file: resumeBuffer,
        fileName: `${user._id}_resume${path.extname(resumeFile.originalname)}`,
        folder: "/todoApp/users/resumes",
      });

      user.resume = uploadedResume.url;
      fs.unlinkSync(resumeFile.path);
    }

    // ✅ Background Image Upload
    if (file.backgroundImage?.[0]) {
      const backgroundFile = file.backgroundImage[0];
      const backgroundBuffer = fs.readFileSync(backgroundFile.path);

      const uploadedBackground = await imagekit.upload({
        file: backgroundBuffer,
        fileName: `${user._id}_background${path.extname(backgroundFile.originalname)}`,
        folder: "/todoApp/users/backgrounds",
      });

      user.backgroundImage = uploadedBackground.url;
      fs.unlinkSync(backgroundFile.path);
    }
  }

  await user.save();

  await addActivity(user._id, "Profile Updated", "You updated your profile information.");

  return await findUserWithCardsById(user._id);
};



export const selectPackageService = async (userId, priceId) => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { selectedPackage: priceId },
    { new: true }
  );

  return updatedUser;
};
