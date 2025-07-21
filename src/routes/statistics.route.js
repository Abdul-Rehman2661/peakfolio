import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getTaskStatistics } from "../controllers/statistics.controller.js";

const router = express.Router();

router.get("/", authenticate, getTaskStatistics);

export default router;
