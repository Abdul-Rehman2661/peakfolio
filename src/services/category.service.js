import Category from "../models/category.model.js";
import Task from "../models/task.model.js";
import User from "../models/user.model.js";

export const createCategory = async (name, userId) => {
  const category = await Category.create({ name, user: userId });
  await User.findByIdAndUpdate(userId, {
    $push: { catagories: category._id },
  });
  return category;
};

export const updateCategoryById = async (categoryId, newName) => {
  const updated = await Category.findByIdAndUpdate(
    categoryId,
    { name: newName },
    { new: true }
  );
  return updated;
};

export const deleteCategoryById = async (categoryId, userId) => {
  await Category.findByIdAndDelete(categoryId);
  await User.findByIdAndUpdate(userId, {
    $pull: { catagories: categoryId },
  });
};

export const getStatsByUserId = async (userId) => {
  const categories = await Category.find({ user: userId });

  const stats = await Promise.all(
    categories.map(async (cat) => {
      const total = await Task.countDocuments({
        category: cat._id,
        user: userId,
      });

      const completed = await Task.countDocuments({
        category: cat._id,
        user: userId,
        isCompleted: true,
      });

      return {
        _id: cat._id,
        name: cat.name,
        goals: total,
        achievement: completed,
      };
    })
  );

  return stats;
};
