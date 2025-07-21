import express from "express";
import authRoutes from "./auth.route.js";
import taskRoutes from "./task.route.js";
import resumeRoutes from "./resume.route.js";
import paymentRoutes from "./payment.route.js";
import categoryRoutes from "./category.route.js";
import statisticsRoutes from "./statistics.route.js";
import planRoutes from "./plan.route.js";
import achievementRoutes from "./achievement.routes.js";
import accomplishmentRoutes from "./accomplishment.routes.js";



const router = express.Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/resume", resumeRoutes);
router.use("/payments", paymentRoutes);
router.use("/categories", categoryRoutes);
router.use("/statistics", statisticsRoutes);
router.use("/plan", planRoutes);
router.use("/achievements", achievementRoutes);
router.use("/accomplishments", accomplishmentRoutes);

export default router;
