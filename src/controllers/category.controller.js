import {
  createCategory,
  updateCategoryById,
  deleteCategoryById,
  getStatsByUserId,
} from "../services/category.service.js";

import messages from "../utilities/messages.js";
import {
  successResponse,
  notFoundResponse,
  serverErrorResponse,
} from "../utilities/response.js";

export const addCategory = async (req, res) => {
  const { name } = req.body;
  const userId = req.user._id;

  try {
    const category = await createCategory(name, userId);
    return successResponse(res, messages.updateSuccess, { category });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  try {
    const updated = await updateCategoryById(id, name);
    if (!updated) {
      return notFoundResponse(res, messages.NotFound);
    }
    return successResponse(res, messages.updateSuccess, { category: updated });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const deleteCategory = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  try {
    await deleteCategoryById(id, userId);
    return successResponse(res, messages.deleteSuccess);
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const getCategoryStats = async (req, res) => {
  const userId = req.user._id;

  try {
    const stats = await getStatsByUserId(userId);
    return successResponse(res, messages.ok, stats);
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};
