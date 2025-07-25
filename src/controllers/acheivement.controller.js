import {
  createAchievementService,
  getAchievementsService,
  getAchievementByIdService,
  updateAchievementService,
  deleteAchievementService,
} from "../services/acheivement.service.js";
import {
  successResponse,
  serverErrorResponse,
  badRequestErrorResponse,
} from "../utilities/response.js";
import messages from "../utilities/messages.js";
import Category from "../models/category.model.js";
import Achievement from "../models/acheivement.model.js";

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

    // ✅ Parse customStats if it's a JSON string
    let customStats = [];
    if (req.body.customStats) {
      try {
        customStats = JSON.parse(req.body.customStats);
      } catch (err) {
        return errorResponse(res, "Invalid customStats JSON format");
      }
    }

    // ✅ Extract file names from multer uploads
    const attachments = req.files?.map((file) => file.filename) || [];

    const achievement = await createAchievementService({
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
    });

    return successResponse(res, messages.achievementCreated, achievement);
  } catch (error) {
    console.error("Create Achievement Error:", error);
    return errorResponse(res, messages.serverError);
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
    const { id } = req.params;
    const updates = req.body;

    console.log("params:", id);
    console.log("body:", updates); // ✅ Will work for both JSON and form-data

    const updated = await updateAchievementService(id, updates);
    if (!updated) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    return res
      .status(200)
      .json({ message: "Updated successfully", data: updated });
  } catch (error) {
    console.error("Update error:", error);
    return res.status(500).json({ message: "Failed to update achievement" });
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
