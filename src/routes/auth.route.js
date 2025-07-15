import express from "express"
import { signup, login, updateUserProfile, updateUserSettings } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getUserStatistics } from "../controllers/statistics.controller.js";
import upload from "../middlewares/multer.js";


const router = express.Router();

router.post("/signup/user", signup);
router.post("/login/user", login);

router.patch("/users/profile", authenticate, upload.single("resume"), updateUserProfile);
router.patch("/user/settings", authenticate, updateUserSettings);

router.get("/", authenticate, getUserStatistics);

export default router;