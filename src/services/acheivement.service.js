import Achievement from "../models/acheivement.model.js";
import Category from "../models/category.model.js";

export const createAchievementService = async (data) => {
  const { category: categoryId, user } = data;

  const newAchievement = new Achievement(data);
  await newAchievement.save();

  const category = await Category.findOne({ _id: categoryId, user });

  if (category) {
    category.goals += 1;
    if (newAchievement.isCompleted) {
      category.achievements += 1;
    }
    await category.save();
  }

  return newAchievement;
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
