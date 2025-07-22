import PremiumFeature from "../models/PremiumFeature.model.js";

export const createPremiumFeature = async (data) => {
  return await PremiumFeature.create(data);
};

export const getAllActivePremiumFeatures = async () => {
  return await PremiumFeature.find({ isActive: true });
};

export const getPremiumFeatureById = async (id) => {
  return await PremiumFeature.findById(id);
};
