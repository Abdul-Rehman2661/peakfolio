import express from "express";
import {
  attachCard,
  setDefaultCard,
  chargeCustomerForResume,
  downloadResumePDF,
  getAllPackages, 
  getSinglePackage
} from "../controllers/payment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { selectPackage } from '../controllers/payment.controller.js';

const router = express.Router();

router.post("/attach-card", attachCard);
router.post("/set-default-card", setDefaultCard);
router.post("/charge", chargeCustomerForResume);
router.get("/download-pdf", downloadResumePDF);

router.get('/packages', getAllPackages);
router.get('/packages/:priceId', getSinglePackage);
router.post('/packages/select', authenticate, selectPackage);
export default router;