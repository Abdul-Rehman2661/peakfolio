import Activity from "../models/recentActivity.model.js";

export const addActivity = async (userId, title, description) => {
  return await Activity.create({
    user: userId,
    title,
    description,
  });
};

export const getRecentActivitiesService = async (userId) => {
  return await Activity.find({ user: userId })
    .sort({ createdAt: -1 })
    .select("title description createdAt");
};
