import express from "express";
import {
  createStripeCustomer,
  attachCard,
  setDefaultCard,
  chargeCustomerForResume,
  downloadResumePDF,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-customer", createStripeCustomer);
router.post("/attach-card", attachCard);
router.post("/set-default-card", setDefaultCard);
router.post("/charge", chargeCustomerForResume);
router.get("/download-pdf", downloadResumePDF);

export default router;
