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
console.log("uploadResponse", uploadResponse);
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


