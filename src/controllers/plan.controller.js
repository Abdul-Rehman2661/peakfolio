import { subscribePlanValidation } from "../validation/plan.validation.js";
import {
  subscribeToPlanService,
} from "../services/plan.service.js";

import messages from "../utilities/messages.js";
import {
  successResponse,
  badRequestErrorResponse,
  serverErrorResponse,
} from "../utilities/response.js";

export const subscribeToPlan = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { planType } = req.body;

    const { error } = subscribePlanValidation({ planType });
    if (error) {
      return badRequestErrorResponse(res, messages.empytyField + " Plan Type");
    }

    const updatedUser = await subscribeToPlanService(userId, planType);

    return successResponse(res, messages.success, {
      plan: updatedUser.plan,
      expiresOn: updatedUser.proExpiresOn,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
