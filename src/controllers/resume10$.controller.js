import { uploadResume as uploadResumeService, checkConversionStatus } from '../services/fileService.js';
import  fs  from 'fs';
import path from 'path';
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from 'uuid';
import { payForResume } from "../services/resume10$.service.js"
import { generateCoverLetterService } from "../services/resume10$.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileId = uuidv4();
    const fileExt = path.extname(req.file.originalname);
    const filename = `${fileId}${fileExt}`;
    const filePath = path.join('uploads', filename);

    await fs.rename(req.file.path, filePath);

    res.status(200).json({
      status: 'success',
      fileId,
      filename,
      message: 'File uploaded successfully',
      conversion_status: 'pending'
    });

  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(console.error);
    }
    res.status(500).json({ error: 'File upload failed' });
  }
};

export const convertResume = async (fileId, templateId) => {
  const filePath = path.join('uploads', `${fileId}.pdf`);
  try {
    await fs.access(filePath);
  } catch {
    throw new Error('Original file not found - upload may have failed');
  }

  return {
    status: 'conversion_started',
    fileId,
    templateUsed: templateId,
    timestamp: new Date().toISOString()
  };
};

export const getConversionStatus = async (req, res) => {
  try {
    const { file_id } = req.params;
    const result = await checkConversionStatus(file_id);

    res.json(result);
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const handleResumePayment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { fileId } = req.body;

    if (!fileId) return serverErrorResponse(res, 400, "fileId is required");

    const result = await payForResume(userId, fileId);

    return successResponse(res, {
      message: result.alreadyPaid
        ? "Payment already made. Download available."
        : "Payment successful. Resume ready to download.",
      data: { downloadUrl: result.downloadUrl },
    });
  } catch (err) {
    console.error("💥 Error in /resume/pay:", err); // 🐞 log actual error
    return serverErrorResponse(res, 500, err.message || "Something went wrong");
  }
};


export const downloadResume = async (req, res) => {
  try {
    const { fileId } = req.params;

    const filePath = path.join(__dirname, "..", "uploads", `${fileId}.pdf`);

    console.log("Checking for file at:", filePath);
console.log("Uploads folder contains:");
fs.readdirSync(path.join(__dirname, "..", "uploads")).forEach(file => console.log(" -", file));


    if (!fs.existsSync(filePath)) {
      console.error("❌ File not found:", filePath);
      return res.status(404).json({
        success: false,
        message: "Converted resume not found",
      });
    }

    return res.download(filePath, `${fileId}.pdf`); 
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


export const generateCoverLetter = async (req, res) => {
  try {
    const { name, jobTitle, companyName, customMessage } = req.body;

    console.log("Incoming Request:", { name, jobTitle, companyName, customMessage });

    if (!name || !jobTitle || !companyName) {
      return serverErrorResponse(res, 400, "All fields except customMessage are required");
    }

    const letter = await generateCoverLetterService({ name, jobTitle, companyName, customMessage });

    return successResponse(res, "Cover letter generated", { letter });
  } catch (err) {
    console.error("Cover letter generation failed:", err);
    return serverErrorResponse(res, 500, "Internal server error");
  }
};




