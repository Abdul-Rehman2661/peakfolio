import { getUserTaskStats } from "../services/statistics.service.js";
import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
} from "../utilities/response.js";

export const getUserStatistics = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stats = await getUserTaskStats(userId);

    return successResponse(res, messages.ok, stats);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
