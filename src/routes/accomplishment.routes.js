import express from "express";
import { createAccomplishment } from "../controllers/accomplishment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { updateAccomplishment } from "../controllers/accomplishment.controller.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/", authenticate, upload.array("attachments", 5), createAccomplishment);
router.put("/:id", upload.array("attachFile"), updateAccomplishment);

export default router;
