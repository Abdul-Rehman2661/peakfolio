import {
  createStripeCustomerService,
  attachCardService,
  setDefaultCardService,
  chargeCustomerService,
  downloadResumePDFService,
} from "../services/payment.service.js";

import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
  notFoundResponse,
  badRequestErrorResponse,
} from "../utilities/response.js";

export const createStripeCustomer = async (req, res) => {
  try {
    const { email, name } = req.body;
    const customer = await createStripeCustomerService(email, name);
    return successResponse(res, messages.stripeCus, { customer });
  } catch (err) {
    return serverErrorResponse(res, messages.stripeCusErr);
  }
};

export const attachCard = async (req, res) => {
  try {
    const { userId, customerId, paymentMethodId, cardholderName } = req.body;
    const methodId = await attachCardService(userId, customerId, paymentMethodId, cardholderName);
    return successResponse(res, messages.CardAttach, { paymentMethodId: methodId });
  } catch (err) {
    return serverErrorResponse(res, messages.attachCardErr);
  }
};

export const setDefaultCard = async (req, res) => {
  try {
    const { userId, customerId, paymentMethodId } = req.body;
    await setDefaultCardService(userId, customerId, paymentMethodId);
    return successResponse(res, messages.setDefaultCard);
  } catch (err) {
    return serverErrorResponse(res, messages.setDefaultCardErr);
  }
};

export const chargeCustomerForResume = async (req, res) => {
  try {
    const { userId } = req.body;
    const intent = await chargeCustomerService(userId);
    if (!intent) {
      return notFoundResponse(res, messages.NotFound);
    }
    return successResponse(res, messages.success, { paymentIntent: intent });
  } catch (err) {
    return serverErrorResponse(res, messages.paymentCapture);
  }
};

export const downloadResumePDF = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return badRequestErrorResponse(res, messages.empytyField + " User ID");
    }

    const fileSent = await downloadResumePDFService(userId, res);
    if (!fileSent) {
      return notFoundResponse(res, messages.NotFound);
    }
  } catch (err) {
    return serverErrorResponse(res, messages.DownloafResumeErr);
  }
};
