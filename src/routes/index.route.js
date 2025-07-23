import express from "express";
import authRoutes from "./auth.route.js";
import taskRoutes from "./task.route.js";
import resumeRoutes from "./resume.route.js";
import paymentRoutes from "./payment.route.js";
import categoryRoutes from "./category.route.js";
import statisticsRoutes from "./statistics.route.js";
import achievementRoutes from "./achievement.routes.js";
import accomplishmentRoutes from "./accomplishment.routes.js";
import recentActivity from "./reacentActivity.route.js";
import premium from "./premium.routes.js";
import upload from "./resume10$.routes.js";


const router = express.Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/resume", resumeRoutes);
router.use("/payments", paymentRoutes);
router.use("/categories", categoryRoutes);
router.use("/statistics", statisticsRoutes);
router.use("/achievements", achievementRoutes);
router.use("/accomplishments", accomplishmentRoutes);
router.use("/recent", recentActivity);
router.use("/premium", premium);
router.use("/upload", upload);

export default router;
