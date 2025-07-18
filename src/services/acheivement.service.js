import Achievement from "../models/acheivement.model.js";

export const createAchievementService = async (req, attachments = []) => {
    const data = req.body;
    data.createdBy = req.user._id;
    data.attachments = attachments;
    return await Achievement.create(data);
  };

export const getAchievementsService = async (userId) => {
  return await Achievement.find({ createdBy: userId });
};

export const getAchievementByIdService = async (id) => {
  return await Achievement.findById(id);
};

export const updateAchievementService = async (id, updates) => {
  return await Achievement.findByIdAndUpdate(id, updates, { new: true });
};

export const deleteAchievementService = async (id) => {
  return await Achievement.findByIdAndDelete(id);
};
