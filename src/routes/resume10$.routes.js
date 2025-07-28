import express from 'express';
import multer from 'multer';
import { uploadResume,  startConversion} from '../services/file.Service.js';
import { checkConversionStatus } from '../services/file.Service.js'
import { handleResumePayment, downloadResume, uploadResumeController } from "../controllers/resume10$.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { generateCoverLetter } from "../controllers/resume10$.controller.js";
// import upload from '../middlewares/multer.js';



const router = express.Router();

const upload = multer({ 
  dest: 'uploads/'
});

  // router.post('/upload', upload.single('resume'), async (req, res) => {
  //   try {
  //     const result = await uploadResume(req.file);
  //     res.json({
  //       status: 'success',
  //       fileId: result.fileId,
  //       message: 'File uploaded successfully'
  //     });
  //   } catch (error) {
  //     res.status(500).json({ error: error.message });
  //   }
  // });


  router.post('/upload', upload.single('resume'), uploadResumeController);



  router.post('/convert/:file_id', 
    express.json(), 
    express.urlencoded({ extended: true }), 
    async (req, res) => {
      try {
        console.log('Incoming request body:', req.body);
        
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
  
        const templateId = req.body.templateId || req.body['templateId'];
        
        if (!templateId) {
          return res.status(400).json({
            error: 'templateId is required',
            receivedBody: req.body,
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
  
  router.get('/status/:file_id', async (req, res) => {
    try {
      const status = await checkConversionStatus(req.params.file_id);
      res.json(status);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  });

router.post("/pay", authenticate, handleResumePayment);
router.post("/generate", generateCoverLetter);

  

  
  export default router;
