import Achievement from "../models/acheivement.model.js";
import Category from "../models/category.model.js";
import mongoose from "mongoose";
import {updateCategoryStats} from "../services/category.service.js"

export const createAchievementService = async (data) => {
  const newAchievement = new Achievement(data);
  const savedAchievement = await newAchievement.save();

  // 🟢 Add this:
  if (data.category) {
    await updateCategoryStats({
      categoryId: data.category,
      incAchievement: 1,
    });
  }

  return savedAchievement;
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
