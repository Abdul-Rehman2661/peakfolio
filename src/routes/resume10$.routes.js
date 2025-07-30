import express from 'express';
import multer from 'multer';
import { uploadResume} from '../services/file.Service.js';
// import { checkConversionStatus } from '../services/file.Service.js'
import {  uploadResumeController, convertResume, generateCoverLetter } from "../controllers/resume10$.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";



const router = express.Router();

const upload = multer({ 
  dest: 'uploads/'
});

router.post('/upload', upload.single('resume'), authenticate, uploadResumeController);

router.post('/convert', convertResume);
  
router.get('/status/:file_id', async (req, res) => {
    try {
      const status = await checkConversionStatus(req.params.file_id);
      res.json(status);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  });

// router.post("/pay", authenticate, handleResumePayment);
router.post("/generate", generateCoverLetter);

  

  
  export default router;
