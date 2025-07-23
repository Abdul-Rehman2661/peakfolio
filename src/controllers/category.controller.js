import { getCategoryStatsService } from "../services/category.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import messages from "../utilities/messages.js";

export const getCategoryStatsController = async (req, res) => {
  try {
    const userId = req.user?.userId; 
    const data = await getCategoryStatsService(userId);
    return successResponse(res, messages.ok, data);
  } catch (error) {
    console.error(error);
    return serverErrorResponse(res, messages.CategoryErr);
  }
};
