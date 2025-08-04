import express from "express"
import { signup, login, updateUser, logout, forgotPassword} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getLoggedInUser } from "../controllers/auth.controller.js";
import { getAllUsers } from "../controllers/auth.controller.js";
import upload from "../middlewares/multer.js";


const router = express.Router();

router.post("/signup/user", signup);
router.post("/login/user", login);

router.get("/user/all", getAllUsers);

router.patch("/user/update", authenticate, upload.fields([{name: "profileImage"}, {name: "resume"}, {name: "backgroundImage"}]), updateUser);
router.get("/user/me", authenticate, getLoggedInUser);
router.post("/user/logout", authenticate, logout );
router.post("/forgot-password", forgotPassword);
export default router;