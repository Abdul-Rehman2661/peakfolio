import express from "express";
import bodyParser from "body-parser";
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
import {routes} from "./resume10$.routes.js";

const app = express();
const router = express.Router();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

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
router.use('/resume/upload', routes);


router.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
      success: false, 
      message: err.message || 'Something went wrong!' 
    });
  });
  
export default router;
