import express from 'express';
import multer from 'multer';
import { uploadResume,  startConversion} from '../services/fileService.js';
import { checkConversionStatus } from '../services/fileService.js'
import { handleResumePayment, downloadResume } from "../controllers/resume10$.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  initiateDownloadPayment,
  initiateResumePayment,
  verifyDownload,
} from "../controllers/payment.controller.js";


const router = express.Router();

// Simple configuration - files go to 'uploads/' directory
const upload = multer({ 
  dest: 'uploads/'
});

router.post('/upload', upload.single('resume'), async (req, res) => {
    try {
      const result = await uploadResume(req.file);
      res.json({
        status: 'success',
        fileId: result.fileId,
        message: 'File uploaded successfully'
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Convert endpoint
  router.post('/convert/:file_id', 
    express.json(), // Handle JSON
    express.urlencoded({ extended: true }), // Handle URL-encoded
    async (req, res) => {
      try {
        console.log('Incoming request body:', req.body); // Debug log
        
        // Validate body exists
        if (!req.body || Object.keys(req.body).length === 0) {
          return res.status(400).json({
            error: 'Request body is empty',
            solution: 'Send JSON with templateId or use form-data',
            exampleJSON: {
              "templateId": "professional"
            },
            exampleFormData: {
              "templateId": "professional" 
            }
          });
        }
  
        // Get templateId with fallback
        const templateId = req.body.templateId || req.body['templateId'];
        
        if (!templateId) {
          return res.status(400).json({
            error: 'templateId is required',
            receivedBody: req.body, // Echo back what was received
            validTemplates: ['professional', 'creative', 'academic']
          });
        }
  
        const result = await startConversion(req.params.file_id, templateId);
        res.json(result);
  
      } catch (error) {
        console.error('Conversion error:', error);
        res.status(500).json({ 
          error: error.message,
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
      }
    }
  );
  
  // Status endpoint
  router.get('/status/:file_id', async (req, res) => {
    try {
      const status = await checkConversionStatus(req.params.file_id);
      res.json(status);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  });

  
router.post("/pay", authenticate, handleResumePayment);

  
router.get("/download/:fileId", authenticate, downloadResume);
  // Payment flow
  router.post(
    '/:fileId/payment',
    express.json(), // Explicit JSON parser
    authenticate,
    initiateResumePayment
  );
  
  
  router.post(
    "/:fileId/verify",
    authenticate,
    verifyDownload
  );
  
  // Download endpoint (protected)
  router.get(
    "/:fileId",
    authenticate,
    downloadResume
  );
  
  export default router;
