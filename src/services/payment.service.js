import * as stripeService from "../lib/stripe.js";
import Stripe from "stripe";
import Card from "../models/card.model.js";
import User from "../models/user.model.js";
import Resume from "../models/resume.model.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createStripeCustomerService = async (email, name) => {
  return await stripeService.createCustomer(email, name);
};

export const attachCardService = async (userId, customerId, paymentMethodId, cardholderName) => {
  return await stripeService.attachPaymentMethod(userId, customerId, paymentMethodId, cardholderName);
};

export const setDefaultCardService = async (userId, customerId, paymentMethodId) => {
  return await stripeService.setDefaultPaymentMethod(userId, customerId, paymentMethodId);
};

export const chargeCustomerService = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.stripeCustomerId) return null;
  return await stripeService.chargeCustomer(userId, user.stripeCustomerId);
};

export const downloadResumePDFService = async (userId, res) => {
  const resumePath = path.join(__dirname, "../../resumes", `${userId}.pdf`);
  if (!fs.existsSync(resumePath)) return false;

  res.download(resumePath, "resume.pdf");
  return true;
};

// Extend your existing Stripe service

