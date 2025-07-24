import { v4 as uuidv4 } from 'uuid';
import { convertWithOpenRouter } from './resume10$.service.js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// File storage directories
const directories = {
  uploads: path.join(__dirname, '..', 'uploads'),
  converted: path.join(__dirname, '..', 'converted')
};

// Initialize directories
await Promise.all(
  Object.values(directories).map(dir => 
    fs.mkdir(dir, { recursive: true })
))

const fileStore = new Map();
const conversionStore = new Map();

export const uploadResume = async (file) => {
  const fileId = uuidv4();
  const filePath = path.join('uploads', `${fileId}${path.extname(file.originalname)}`);

  await fs.rename(file.path, filePath);

  fileStore.set(fileId, {
    originalPath: filePath,
    uploadedAt: new Date()
  });

  return { fileId };
};

export const startConversion = async (fileId, templateId) => {
  if (!fileStore.has(fileId)) {
    throw new Error('Original file not found');
  }

  conversionStore.set(fileId, {
    status: 'processing',
    templateId,
    startedAt: new Date()
  });

  // Simulate conversion process (replace with actual OpenRouter call)
  setTimeout(() => {
    conversionStore.set(fileId, {
      status: 'completed',
      convertedAt: new Date(),
      outputPath: path.join('converted', `${fileId}.pdf`)
    });
  }, 3000); // 3 second delay for demo

  return { fileId, status: 'conversion_started' };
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

// Helper to update conversion status
const updateConversionStatus = (fileId, updates) => {
  const current = conversions.get(fileId) || {};
  conversions.set(fileId, { ...current, ...updates });
};