import Achievement from "../models/acheivement.model.js";
import Category from "../models/category.model.js";
import mongoose from "mongoose";
import {updateCategoryStats} from "../services/category.service.js"

export const createAchievementService = async (data) => {
  const newAchievement = new Achievement(data);
  const savedAchievement = await newAchievement.save();

  // 🟢 Add this:
  if (data.category) {
    await updateCategoryStats({
      categoryId: data.category,
      incAchievement: 1,
    });
  }

  return savedAchievement;
};

export const getAchievementsService = async (userId) => {
  return await Achievement.find({ user: userId });
};

export const getAchievementByIdService = async (id) => {
  return await Achievement.findById(id);
};

// export const updateAchievement = async (req, res) => {
//   try {
//     const updates = { ...req.body };
//     const userId = req.user?.userId;

//     // ✅ If attachments are present, upload them via imagekit and get URL
//     if (req.files && req.files.length > 0) {
//       const uploadedUrls = [];

//       for (const file of req.files) {
//         const uploaded = await imagekit(
//           file,
//           `achievement_${userId}_${Date.now()}${path.extname(file.originalname)}`,
//           `/todoApp/users/achievements`
//         );
//         uploadedUrls.push(uploaded.url);
//       }

//       updates.attachments = uploadedUrls; // Replace existing attachments
//     }

//     const updated = await updateAchievementService(req.params.id, updates);

//     if (!updated) return serverErrorResponse(res, messages.NotFound);

//     return successResponse(res, messages.updateSuccess, updated);
//   } catch (error) {
//     console.error("Update error:", error);
//     return serverErrorResponse(res, messages.UpdateAchivementErr);
//   }
// };


export const updateAchievementService = async (id, updates) => {
  return await Achievement.findByIdAndUpdate(id, updates, { new: true });
};

export const deleteAchievementService = async (id) => {
  return await Achievement.findByIdAndDelete(id);
};
