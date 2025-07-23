import { generateResumeWithTemplate } from "../services/resume10$.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import {extractTextFromResume} from "../utilities/extractTextFromResume.js"
import messages from "../utilities/messages.js";

export const generateResumeController = async (req, res) => {
  try {
    const fileBuffer = req.file.buffer;
    const fileName = req.file.originalname;
    const selectedTemplate = req.body.template;

    const extractedText = await extractTextFromResume(fileBuffer, fileName);
    const aiFormatted = await generateResumeWithTemplate(extractedText, selectedTemplate);
    const pdf = await convertResumeToPDF(aiFormatted);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=resume.pdf`);
    res.send(pdf);
  } catch (err) {
    console.error(err);
    serverErrorResponse(res, err.message || "Failed to generate resume");
  }
};
