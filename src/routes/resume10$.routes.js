import express from "express";
import { generateResumeController } from "../controllers/resume10$.controller.js";
import  upload  from "../middlewares/multer.js";
import { validateTemplateField } from "../validation/resume10$.validation.js";

const router = express.Router();

router.post(
  "/generate",
  upload.single("resume"), // File input name should be 'resume'
  validateTemplateField,
  generateResumeController
);

export default router;
