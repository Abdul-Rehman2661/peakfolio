import {
    createPremiumFeature,
    getAllActivePremiumFeatures,
    getPremiumFeatureById
  } from "../services/premium.service.js";
  import { createPremiumFeatureSchema } from "../validation/premium.validation.js";
  import { successResponse, serverErrorResponse } from "../utilities/response.js";
  import messages from "../utilities/messages.js";
  

  export const addPremiumFeature = async (req, res) => {
    try {
      const { error, value } = createPremiumFeatureSchema.validate(req.body);
      if (error) {
        return serverErrorResponse(res, messages.validationErrors, error.details);
      }
  
      const feature = await createPremiumFeature(value);
      return successResponse(res, messages.featureCreated, feature);
    } catch (err) {
      return serverErrorResponse(res, messages.AddPremiumFeatureErr, err.message);
    }
  };
  
  export const getPremiumFeatures = async (req, res) => {
    try {
      const features = await getAllActivePremiumFeatures();
      return successResponse(res, messages.ok, features);
    } catch (err) {
      return serverErrorResponse(res, messages.GetPremiumFeatureErr, err.message);
    }
  };
  
  export const getPremiumFeature = async (req, res) => {
    try {
      const feature = await getPremiumFeatureById(req.params.id);
      if (!feature) return serverErrorResponse(res, messages.NotFound, "Not Found");
  
      return successResponse(res, messages.ok, feature);
    } catch (err) {
      return errorResponse(res, messages.GetPremiumFeatureErr, err.message);
    }
  };
  