import { uploadResume as uploadResumeService, checkConversionStatus } from '../services/fileService.js';
import  fs  from 'fs';
import path from 'path';
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from 'uuid';
import { payForResume } from "../services/resume10$.service.js"
import { successResponse, serverErrorResponse } from "../utilities/response.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileId = uuidv4();
    const fileExt = path.extname(req.file.originalname);
    const filename = `${fileId}${fileExt}`;
    const filePath = path.join('uploads', filename);

    // Move from temp location to permanent storage
    await fs.rename(req.file.path, filePath);

    res.status(200).json({
      status: 'success',
      fileId,
      filename,
      message: 'File uploaded successfully',
      conversion_status: 'pending'
    });

  } catch (error) {
    // Clean up temp file if error occurs
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(console.error);
    }
    res.status(500).json({ error: 'File upload failed' });
  }
};

export const convertResume = async (fileId, templateId) => {
  // Verify the file exists first
  const filePath = path.join('uploads', `${fileId}.pdf`);
  try {
    await fs.access(filePath);
  } catch {
    throw new Error('Original file not found - upload may have failed');
  }

  // Your conversion logic here
  // ...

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

    const filePath = path.join("uploads", `${fileId}.pdf`);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Converted resume not found",
      });
    }

    res.download(filePath); 
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


