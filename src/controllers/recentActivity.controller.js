import { getRecentActivitiesService } from "../services/recentActivity.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import messages from "../utilities/messages.js";

export const getRecentActivities = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return serverErrorResponse(res, messages.NotFound);
    }

    const activities = await getRecentActivitiesService(userId);
    return successResponse(res, messages.ok, activities);
  } catch (error) {
    console.error(error);
    return serverErrorResponse(res, messages.GetRecentActErr);
  }
};
