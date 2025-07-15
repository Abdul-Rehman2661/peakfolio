import express from "express";
import { subscribeToPlan } from "../controllers/plan.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/subscribe", authenticate, subscribeToPlan);

export default router;
