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

// export const getCategoriesByUser = async (userId) => {
//   return await Category.find({ "user._id": userId }).sort({ createdAt: -1 });
// };


export const getCategoriesByUser = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return authorizationErrorResponse(res, messages.unauthorized);
    }

    const categories = await getCategoriesByUser(userId);
    return successResponse(res, messages.categoryFetched, categories);
  } catch (err) {
    console.error("Error in getCategoriesByUser:", err);
    return errorResponse(res, messages.internalServerError);
  }
};

export const deleteCategory = async (categoryId) => {
  return await Category.findByIdAndDelete(categoryId);
};

export const updateCategoryStats = async ({ categoryId, incGoal = 0, incAchievement = 0 }) => {
  try {
    await Category.updateOne(
      { _id: categoryId },
      {
        $inc: {
          goals: incGoal,
          achievements: incAchievement,
        },
      }
    );
  } catch (error) {
    console.error("Failed to update category stats:", error);
  }
};
