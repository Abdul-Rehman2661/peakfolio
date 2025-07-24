import { uploadResume as uploadResumeService, checkConversionStatus } from '../services/fileService.js';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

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