import {
  createStripeCustomerService,
  attachCardService,
  setDefaultCardService,
  chargeCustomerService,
  downloadResumePDFService,
} from "../services/payment.service.js";
import Resume from "../models/resume.model.js";
import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
  notFoundResponse,
  badRequestErrorResponse,
} from "../utilities/response.js";
import { chargeCustomer } from "../lib/stripe.js";
import path from "path";
import fs from "fs";
import {fetchAllPackages, fetchSinglePackage} from "../lib/stripe.js"
import { createResumePaymentIntent, verifyResumePayment } from "../lib/stripe.js";
import { selectPackageService } from '../services/auth.service.js';
import User from "../models/user.model.js"


export const createStripeCustomer = async (req, res) => {
  try {
    const { email, name } = req.body;
    const customer = await createStripeCustomerService(email, name);
    return successResponse(res, messages.stripeCus, { customer });
  } catch (err) {
    return serverErrorResponse(res, messages.stripeCusErr);
  }
};

export const attachCard = async (req, res) => {
  try {
    const { userId, customerId, paymentMethodId, cardholderName } = req.body;
    const methodId = await attachCardService(userId, customerId, paymentMethodId, cardholderName);
    return successResponse(res, messages.CardAttach, { paymentMethodId: methodId });
  } catch (err) {
    return serverErrorResponse(res, messages.attachCardErr);
  }
};

export const setDefaultCard = async (req, res) => {
  try {
    const { userId, customerId, paymentMethodId } = req.body;
    await setDefaultCardService(userId, customerId, paymentMethodId);
    return successResponse(res, messages.setDefaultCard);
  } catch (err) {
    return serverErrorResponse(res, messages.setDefaultCardErr);
  }
};

export const chargeCustomerForResume = async (req, res) => {
  try {
    const { userId, amount, priceId, expiryCount } = req.body;
console.log("expiryCount:", expiryCount);
    const intent = await chargeCustomerService(userId, amount);

    if (!intent) {
      return notFoundResponse(res, messages.NotFound);
    }

    if (intent && priceId) {
      const now = new Date();
      console.log("now", now);
      const expiryDate = new Date(now.setDate(now.getDate() + expiryCount));
      await User.findByIdAndUpdate(userId, {
        selectedPackage: priceId,
        packageExpireyDate: expiryDate,
        isFeatured: true,
      });
    }

    return successResponse(res, messages.success, { paymentIntent: intent });
  } catch (error) {
    return errorResponse(res, error.message || "Something went wrong");
  }
};


export const initiateResumePayment = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({
        success: false,
        error: "Invalid request format - expected JSON"
      });
    }

    const { fileId } = req.params;
    const userId = req.user._id;
    console.log("Incoming user ID:", req.user._id);
    console.log("Type of user ID:", typeof req.user._id);
    
    const testUser = await User.findById(req.user._id);
    console.log("Test user lookup:", testUser ? "Found" : "Not found");
    
    const paymentIntent = await createResumePaymentIntent(req.user._id, req.params.fileId);
    
    res.json({
      success: true,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
   
    console.error("Payment error details:", {
      error: error.message,
      stack: error.stack,
      userIdUsed: req.user._id
    });
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
};

export const downloadResumePDF = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return badRequestErrorResponse(res, messages.empytyField + " User ID");
    }

    const fileSent = await downloadResumePDFService(userId, res);
    if (!fileSent) {
      return notFoundResponse(res, messages.NotFound);
    }
  } catch (err) {
    return serverErrorResponse(res, messages.DownloafResumeErr);
  }
};

export const initiateDownloadPayment = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user._id;

    const { clientSecret, paymentIntentId } = await createResumePaymentIntent(userId, fileId);
    
    await Resume.findOneAndUpdate(
      { fileId, userId },
      { $set: { paymentIntentId } },
      { new: true }
    );

    res.json({
      success: true,
      clientSecret,
      paymentIntentId,
      message: "Payment intent created"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

export const verifyDownload = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user._id;

    const resume = await Resume.findOne({ fileId, userId });
    if (!resume) throw new Error("Resume not found");

    const payment = await verifyResumePayment(resume.paymentIntentId);
    
    resume.isPaid = true;
    resume.paidAt = new Date();
    await resume.save();

    res.json({
      success: true,
      downloadUrl: `/api/resume/download/${fileId}`,
      paidAt: resume.paidAt
    });
  } catch (error) {
    res.status(402).json({
      success: false,
      error: error.message
    });
  }
};

export const downloadResume = async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user._id;

    const resume = await Resume.findOne({ fileId, userId });
    if (!resume) throw new Error("Resume not found");
    if (!resume.isPaid) throw new Error("Payment required");

    const filePath = path.join(__dirname, '..', 'converted', `${fileId}.pdf`);
    res.download(filePath, `resume_${fileId}.pdf`);
    
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

export const getAllPackages = async (req, res) => {
  try {
    const packages = await fetchAllPackages();
    return successResponse(res, {
      message: 'Packages fetched successfully',
      data: packages,
    });
  } catch (error) {
    console.error('Error fetching packages:', error);
    return serverErrorResponse(res, {
      message: 'Failed to fetch packages',
      error,
    });
  }
};

export const getSinglePackage = async (req, res) => {
  try {
    const { priceId } = req.params;

    const singlePackage = await fetchSinglePackage(priceId);

    return successResponse(res, {
      message: 'Package fetched successfully',
      data: singlePackage,
    });
  } catch (error) {
    console.error('Error fetching single package:', error);
    return serverErrorResponse(res, {
      message: 'Failed to fetch package',
      error,
    });
  }
};

export const selectPackage = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { priceId } = req.body;

    if (!priceId) {
      return serverErrorResponse(res, { message: "priceId is required" });
    }

    const updatedUser = await selectPackageService(userId, priceId);

    return successResponse(res, {
      message: "Package selected successfully",
      data: { selectedPackage: updatedUser.selectedPackage }
    });
  } catch (error) {
    console.error('Error selecting package:', error);
    return serverErrorResponse(res, {
      message: "Failed to select package",
      error,
    });
  }
};


