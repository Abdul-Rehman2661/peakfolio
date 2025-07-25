import Category from "../models/category.model.js";

export const createCategoryService = async (data, userId) => {
  const newCategory = new Category({ ...data, user: userId });
  return await newCategory.save();
};


export const updateCategory = async (categoryId, newName) => {
  return await Category.findByIdAndUpdate(
    categoryId,
    { name: newName },
    { new: true }
  );
};

export const getCategoriesByUser = async (userId) => {
  return await Category.find({ "user._id": userId }).sort({ createdAt: -1 });
};

export const deleteCategory = async (categoryId) => {
  return await Category.findByIdAndDelete(categoryId);
};
