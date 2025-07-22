import express from "express";
import { addPremiumFeature, getPremiumFeatures, getPremiumFeature } from "../controllers/premium.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getPremiumFeatures);

router.get("/:id", getPremiumFeature);

router.post("/", authenticate, addPremiumFeature);

export default router;
