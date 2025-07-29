import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import uploadFileToImageKit  from "../utilities/imagekit.js";
import {imagekit}  from "../utilities/imagekit.js";
import { convertWithOpenRouter } from "../services/resume10$.service.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const directories = {
  uploads: path.join(__dirname, '..', 'uploads'),
  converted: path.join(__dirname, '..', 'converted')
};

await Promise.all(
  Object.values(directories).map(dir => 
    fs.mkdir(dir, { recursive: true })
))

const fileStore = new Map();
const conversionStore = new Map();

// export const uploadResume = async (file) => {
//   const fileId = uuidv4();
//  const filePath = path.join('uploads', `${fileId}${path.extname(file.originalname)}`);


//   await fs.rename(file.path, filePath);

//   fileStore.set(fileId, {
//     originalPath: filePath,
//     uploadedAt: new Date()
//   });

//   return { fileId };
// };

export const uploadResume = async (file) => {
  if (!file || !file.originalname) {
    throw new Error('Invalid file input');
  }

  const fileId = uuidv4();
  const fileExt = path.extname(file.originalname);
  const filename = `${fileId}${fileExt}`;
  const filePath = path.join(directories.uploads, filename);

  await fs.rename(file.path, filePath);

  const fileBuffer = await fs.readFile(filePath);

  const uploadResponse = await imagekit.upload({
    file: fileBuffer,
    fileName: filename,
    folder: '/resumes', 
    useUniqueFileName: true,
  });

  await fs.unlink(filePath);

  fileStore.set(fileId, {
    originalPath: uploadResponse.url,
    uploadedAt: new Date()
  });

  return {
    fileId,
    resumeUrl: uploadResponse.url
  };
};


export const startConversion = async (fileId, templateId) => {
  if (!fileStore.has(fileId)) {
    throw new Error('Original file not found');
  }

  const originalFilePath = path.join('uploads', `${fileId}.pdf`);
  const convertedFilePath = path.join('converted', `${fileId}.pdf`);

  try {
    // 1. Call OpenRouter to convert the resume
    const { convertedFile } = await convertWithOpenRouter(originalFilePath, templateId);

    // 2. Save the converted file locally
    await fs.writeFile(convertedFilePath, convertedFile);

    // 3. Upload to ImageKit
    const result = await uploadFileToImageKit(
      { path: convertedFilePath },
      `${fileId}.pdf`,
      '/converted-resumes'
    );

    // 4. Update conversionStore (optional)
    conversionStore.set(fileId, {
      status: 'completed',
      convertedAt: new Date(),
      outputPath: convertedFilePath,
      url: result.url,
    });

    // 5. Return response with ImageKit URL
    return {
      fileId,
      status: 'conversion_completed',
      templateId,
      url: result.url,
    };

  } catch (error) {
    console.error('Conversion/upload failed:', error);
    throw new Error('Failed to convert and upload resume');
  }
};

export const checkConversionStatus = (fileId) => {
  if (!fileStore.has(fileId)) {
    throw new Error('File record not found');
  }

  const conversion = conversionStore.get(fileId);
  if (!conversion) {
    throw new Error('No conversion found for this file');
  }

  return {
    fileId,
    status: conversion.status,
    ...(conversion.status === 'completed' && {
      downloadUrl: `/download/${fileId}`,
      convertedAt: conversion.convertedAt
    }),
    ...(conversion.status === 'processing' && {
      startedAt: conversion.startedAt,
      templateUsed: conversion.templateId
    })
  };
};

const updateConversionStatus = (fileId, updates) => {
  const current = conversions.get(fileId) || {};
  conversions.set(fileId, { ...current, ...updates });
};