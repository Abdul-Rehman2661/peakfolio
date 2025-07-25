import express from "express";
import {
  createCategory,
  updateCategory,
  getCategoriesByUser,
  deleteCategory
} from "../controllers/category.controller.js";
import {authenticate} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", authenticate, createCategory);
router.put("/update/:id", authenticate, updateCategory);
router.get("/user", authenticate, getCategoriesByUser);
router.delete("/delete/:id", authenticate, deleteCategory);

export default router;
