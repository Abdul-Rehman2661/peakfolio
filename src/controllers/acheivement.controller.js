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
  
      const attachments = req.files?.map((file) => file.filename) || [];
  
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
  