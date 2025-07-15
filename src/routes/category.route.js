import express from "express";
import {
  addCategory,
  updateCategory,
  deleteCategory,
  getCategoryStats,
} from "../controllers/category.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", authenticate, addCategory);
router.patch("/:id", authenticate, updateCategory);
router.delete("/:id", authenticate, deleteCategory);
router.get("/", authenticate, getCategoryStats);

export default router;
