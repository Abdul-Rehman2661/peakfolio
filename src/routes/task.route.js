// routes/task.routes.js
import express from "express";
import { createTask, updateTask, deleteTask, getFilteredTasks } from "../controllers/task.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/tasks", authenticate, upload.single("attachment"), createTask);
router.patch("/tasks/:id", authenticate, upload.single("attachment"), updateTask);
router.delete("/tasks/:id", authenticate, deleteTask); 

router.get("/tasks", authenticate, getFilteredTasks);


export default router;
