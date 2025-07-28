import ImageKit from "imagekit";
import fs from "fs"

export const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

const uploadFileToImageKit = (file, fileName, folderPath) => {
  return new Promise((resolve, reject) => {
    imagekit.upload(
      {
        file: fs.readFileSync(file.path), // Reads from local upload
        fileName,
        folder: folderPath,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result); // contains .url
      }
    );
  });
};

export default uploadFileToImageKit;