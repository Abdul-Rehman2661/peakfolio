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
  import  uploadFileToImageKit  from "../utilities/imagekit.js";
  import  imagekit  from "../utilities/imagekit.js";
  import path from "path";

 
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



export const deleteAchievement = async (req, res) => {
  try {
    const deleted = await deleteAchievementService(req.params.id);
    if (!deleted) return serverErrorResponse(res, messages.NotFound);
    return successResponse(res, messages.deleteSuccess);
  } catch (error) {
    return serverErrorResponse(res, messages.DeleteAchievement);
  }
};
