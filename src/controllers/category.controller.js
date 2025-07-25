import * as categoryService from "../services/category.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import messages from "../utilities/messages.js";
import Category from "../models/category.model.js";

export const createCategory = async (req, res) => {
  try {
    console.log("BODY:", req.body); // check if body is being sent properly

    const userId = req.user?.userId;
    const category = await categoryService.createCategoryService(
      req.body,
      userId
    );

    return successResponse(res, messages.categoryCreated, category);
  } catch (error) {
    return serverErrorResponse(res, error.message);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const updated = await categoryService.updateCategory(
      req.params.id,
      req.body.name
    );
    return successResponse(res, messages.categoryUpdated, updated);
  } catch (error) {
    return serverErrorResponse(res, error.message);
  }
};

export const getCategoriesByUser = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const categories = await Category.find({ user: userId });

    return res.status(200).json({
      success: true,
      message: "success",
      data: categories,
    });
  } catch (err) {
    console.error("Error in getCategoriesByUser:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    await categoryService.deleteCategory(req.params.id);
    return successResponse(res, messages.categoryDeleted);
  } catch (error) {
    return serverErrorResponse(res, error.message);
  }
};
