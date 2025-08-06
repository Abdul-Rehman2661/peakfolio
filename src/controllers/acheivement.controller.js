import {
  createAchievementService,
    getAchievementsService,
    getAchievementByIdService,
    updateAchievementService,
    deleteAchievementService
  } from "../services/acheivement.service.js";
  import { successResponse, serverErrorResponse,badRequestErrorResponse } from "../utilities/response.js";
  import messages from "../utilities/messages.js";
  import Category from "../models/category.model.js";
  import Achievement  from "../models/acheivement.model.js";
  import { updateCategoryStats } from "../services/category.service.js";
  import  uploadFileToImageKit, { imagekit }  from "../utilities/imagekit.js";
  import path from "path";
  // import ImageKit from "imagekit";
 
  export const createAchievement = async (req, res) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return authorizationErrorResponse(res, messages.unauthorized);
      }
  
      const {
        title,
        description,
        important,
        isCompleted,
        completionDate,
        privateNotes,
        categoryId,
        importantDetails,
        completionDetails
      } = req.body;
  
      let customStats = [];
      if (req.body.customStats) {
        try {
          customStats = JSON.parse(req.body.customStats);
        } catch (err) {
          return serverErrorResponse(res, "Invalid customStats JSON format");
        }
      }
  
      const attachments = [];

if (req.files && req.files.length > 0) {
  for (const file of req.files) {
    const uploaded = await uploadFileToImageKit(
      file,
      `achievement_${userId}_${Date.now()}${path.extname(file.originalname)}`,
      `/todoApp/users/achievements`
    );
    attachments.push(uploaded.url); // Store only the URL
  }
}
  
      const achievementData = {
        title,
        description,
        importantDetails,
        completionDetails,
        important,
        isCompleted,
        completionDate,
        privateNotes,
        customStats,
        attachments,
        category: categoryId,
        user: userId,
      };
  
      const achievement = await createAchievementService(achievementData);
  
      if (categoryId) {
        await updateCategoryStats({
          categoryId,
          incAchievement: 1,
        });
      }
  
      return successResponse(res, messages.achievementCreated, achievement);
    } catch (error) {
      console.error("Create Achievement Error:", error);
      return serverErrorResponse(res, messages.serverError);
    }
  };

export const getAllAchievements = async (req, res) => {
  try {
    const achievements = await getAchievementsService(req?.user?.userId);
    return successResponse(res, messages.ok, achievements);
  } catch (error) {
    return serverErrorResponse(res, messages.GetAcheivementErr);
  }
};

export const getAchievementById = async (req, res) => {
  try {
    const achievement = await getAchievementByIdService(req.params.id);
    if (!achievement) return serverErrorResponse(res, messages.NotFound);
    return successResponse(res, messages.ok, achievement);
  } catch (error) {
    return serverErrorResponse(res, messages.GetAcheivementById);
  }
};

export const updateAchievement = async (req, res) => {
  try {
    const updates = { ...req.body };
    const userId = req.user?.userId;
    const { id } = req.params;

    // ✅ Handle file uploads
    if (req.files && req.files.length > 0) {
      const uploadedUrls = [];

      for (const file of req.files) {
        const uploaded = await uploadFileToImageKit(
          file,
          `achievement_${userId}_${Date.now()}${path.extname(file.originalname)}`,
          "/todoApp/users/achievements"
        );
        uploadedUrls.push(uploaded.url);
      }

      updates.attachments = uploadedUrls;
    }

    // ✅ Handle customStats
    if (req.body.customStats) {
      try {
        updates.customStats = JSON.parse(req.body.customStats);
      } catch (err) {
        console.error("❌ Invalid customStats JSON:", err);
        return serverErrorResponse(res, "Invalid customStats JSON format");
      }
    }

    // ✅ Perform the update
    const updated = await updateAchievementService(id, updates);

    if (!updated) {
      return res.status(404).json({ success: false, message: "Achievement not found" });
    }
    return successResponse(res, messages.updateSuccess, updated);
  } catch (error) {
    console.error("Update error:", error);
    return serverErrorResponse(res, messages.UpdateAchivementErr);
  }
};



export const deleteAchievement = async (req, res) => {
  try {
    const deleted = await deleteAchievementService(req.params.id);
    if (!deleted) return serverErrorResponse(res, messages.NotFound);
    return successResponse(res, messages.deleteSuccess);
  } catch (error) {
    return serverErrorResponse(res, messages.DeleteAchievement);
  }
};
