import express from "express";
import {
  createAchievement,
  getAllAchievements,
  getAchievementById,
  updateAchievement,
  deleteAchievement,
} from "../controllers/acheivement.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  upload.array("attachments", 5),
  createAchievement
);

router.get("/", authenticate, getAllAchievements);
router.get("/:id", authenticate, getAchievementById);
router.put("/:id", authenticate, updateAchievement);
router.delete("/:id", authenticate, deleteAchievement);

export default router;
