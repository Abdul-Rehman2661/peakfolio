import {
    createAchievementService,
    getAchievementsService,
    getAchievementByIdService,
    updateAchievementService,
    deleteAchievementService
  } from "../services/acheivement.service.js";
  import { successResponse, serverErrorResponse } from "../utilities/response.js";
  import messages from "../utilities/messages.js";
  
  
  export const createAchievement = async (req, res) => {
    try {
  
      if (req.body.customStats && typeof req.body.customStats === 'string') {
        try {
          req.body.customStats = JSON.parse(req.body.customStats);
        } catch (err) {
          return serverErrorResponse(res, messages.customStats);
        }
      }
  
      const files = req.files || [];
      const attachments = files.map(file => `/uploads/${file.filename}`);
  
      const achievement = await createAchievementService(req, attachments);
      return successResponse(res, messages.created, achievement);
    } catch (error) {
      console.error("CREATE ERROR:", error);
      return serverErrorResponse(res, messages.CreateAcheivementErr);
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
  