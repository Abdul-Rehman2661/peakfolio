// routes/resumeRoutes.js
import express from "express";
import upload from "../middlewares/Upload.middleware.js"
import { uploadResume }  from "../controllers/resume10$.controller.js"

const router = express.Router();

export const routes = (req, res) => {
  
router.post(
  '/convert',
  upload.single('resume'),
  uploadResume
);
}
export default router;