import {
    createAchievementService,
    getAchievementsService,
    getAchievementByIdService,
    updateAchievementService,
    deleteAchievementService
  } from "../services/acheivement.service.js";
  import { successResponse, serverErrorResponse } from "../utilities/response.js";
  import messages from "../utilities/messages.js";
  import Category from "../models/category.model.js";
  import Achievement  from "../models/acheivement.model.js";
  
  
  export const createAchievement = async (req, res) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return serverErrorResponse(res, 401, messages.unauthorized);
      }
  
      const {
        title,
        description,
        date,
        isCompleted,
        customStats,
        ...rest
      } = req.body;
  
      // Parse customStats safely if needed
      let parsedStats = customStats;
      if (typeof customStats === "string") {
        try {
          parsedStats = JSON.parse(customStats);
        } catch (e) {
          return serverErrorResponse(res, 400, "Invalid customStats format");
        }
      }
  
      const newAchievement = new Achievement({
        user: userId,
        title,
        description,
        date,
        isCompleted,
        customStats: parsedStats,
        ...rest,
      });
  
      const savedAchievement = await newAchievement.save();
  
      // 🔍 Find matching category by name and user
      const matchedCategory = await Category.findOne({ name: title, userId });
    if (matchedCategory) {
      matchedCategory.goals += 1;
      if (isCompleted) matchedCategory.achievements += 1;
      await matchedCategory.save();
    }
  
      return successResponse(res, messages.created, savedAchievement);
    } catch (error) {
      console.error("❌ Error creating achievement:", error);
      return serverErrorResponse(res, 500, "Internal server error");
    }
  };
  
  export const getAllAchievements = async (req, res) => {
    try {
      const achievements = await getAchievementsService(req.user._id);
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
      const updated = await updateAchievementService(req.params.id, req.body);
      if (!updated) return serverErrorResponse(res, messages.NotFound);
      return successResponse(res, messages.updateSuccess, updated);
    } catch (error) {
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
  