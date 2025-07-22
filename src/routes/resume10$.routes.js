import express from "express";
import { generateResumeController } from "../controllers/resume10$.controller.js";
import { validateGenerateResume } from "../validation/resume10$.validation.js";

const router = express.Router();

router.post("/generate", validateGenerateResume, generateResumeController);

export default router;
