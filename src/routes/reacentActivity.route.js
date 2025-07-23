import express from "express";
import { getRecentActivities } from "../controllers/recentActivity.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/activity", authenticate, getRecentActivities);

export default router;
