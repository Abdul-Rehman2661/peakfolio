import express from "express";
import { createTask, updateTask, deleteTask, filterTasks } from "../controllers/task.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/", authenticate, upload.single("attachment"), createTask);
router.patch("/:id", authenticate, upload.single("attachment"), updateTask);
router.delete("/:id", authenticate, deleteTask); 
router.get("/", authenticate, filterTasks);

export default router;
