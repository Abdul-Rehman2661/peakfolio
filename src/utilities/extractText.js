import pdfParse from "pdf-parse";
import mammoth from "mammoth";

export const extractTextFromResume = async (fileBuffer, fileName) => {
  const ext = fileName.split(".").pop().toLowerCase();

  if (ext === "pdf") {
    const data = await pdfParse(fileBuffer);
    return data.text;
  }

  if (ext === "docx") {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value;
  }

  throw new Error("Unsupported file type");
};
