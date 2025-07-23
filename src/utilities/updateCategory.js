import Category from "../models/category.model.js";

export const updateCategoryStats = async ({ categoryName, userId, incGoal = 0, incAchievement = 0 }) => {
  const category = await Category.findOneAndUpdate(
    { name: categoryName, userId },
    {
      $inc: {
        goals: incGoal,
        achievements: incAchievement,
      }
    },
    { upsert: true, new: true }
  );
};
