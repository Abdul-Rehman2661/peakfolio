import { uploadResume as uploadResumeService } from '../services/file.Service.js';
import  fs  from 'fs';
import path from 'path';
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from 'uuid';
// import { payForResume } from "../services/resume10$.service.js"
import { generateCoverLetterService } from "../services/resume10$.service.js";
import {uploadResume} from "../services/file.Service.js"
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import Resume from "../models/resume.model.js"; 
// import {startConversion} from "../services/file.Service.js"
// import { extractTextFromResume } from "../services/extract.service.js";
import { convertWithOpenRouter } from "../services/resume10$.service.js";
import axios from "axios";
import fetch from "node-fetch";
import { createRequire } from "module";
import puppeteer from 'puppeteer';
import pdf from "html-pdf";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");




const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


export const uploadResumeController = async (req, res) => {
  try {
    console.log("in API");
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userId = req.user?.userId;
    console.log("user id", userId);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    console.log(req.file);
    console.log("before service");

    const result = await uploadResume(req.file); 
    console.log("result", result);

    await Resume.create({
      fileId: result.fileId,
      userId,
      originalFileName: req.file.originalname,
      resumeUrl: result.resumeUrl,
      status: "pending",
      paymentStatus: "pending",
    });

    res.status(200).json({
      status: 'success',
      fileId: result.fileId,
      resumeUrl: result.resumeUrl,
      message: 'File uploaded successfully',
      conversion_status: 'pending'
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: error.message || 'Upload failed' });
  }
};



// export const convertResume = async (req, res) => {
//   try {
//     console.log("in API of convert resume")
//     const { resumeUrl, template } = req.body;

//     if (!resumeUrl || !template) {
//       return res.status(400).json({
//         success: false,
//         message: "Both 'resumeUrl' and 'templateId' are required.",
//       });
//     }


//     const pdfBuffer = await fetch(resumeUrl).then((res) => res.buffer());
//     const parsed = await pdfParse(pdfBuffer);
//     const resumeText = parsed.text?.trim();

//     if (!resumeText) {
//       return res.status(422).json({
//         success: false,
//         message: "Could not extract text from resume.",
//       });
//     }
//     const prompt = `
// You are a resume formatter. Below is the raw resume text extracted from a PDF, and an HTML resume template.

// Your job is to:
// - Fill the HTML template using the data from the resume
// - Replace placeholders like {{name}}, {{summary}}, {{experience}}, etc.
// - Return valid HTML only, no extra text.

// Resume Text:
// -------------------------
// ${resumeText}
// -------------------------

// HTML Template:
// -------------------------
// ${template}
// -------------------------
// `;

//     const response = await axios.post(
//       "https://openrouter.ai/api/v1/chat/completions",
//       {
//         model: "openai/gpt-3.5-turbo",
//         messages: [
//           { role: "system", content: "You are an expert resume HTML generator." },
//           { role: "user", content: prompt },
//         ],
//         temperature: 0.2,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     const html = response.data.choices?.[0]?.message?.content?.trim();

//     return res.status(200).json({
//       success: true,
//       convertedResume: html,
//     });
//   } catch (err) {
//     console.error("convertResume error:", err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// };


export const convertResume = async (req, res) => {
  try {
    console.log("in API of convert resume");
    const { resumeUrl, template } = req.body;

    if (!resumeUrl || !template) {
      return res.status(400).json({
        success: false,
        message: "Both 'resumeUrl' and 'templateId' are required.",
      });
    }

    const pdfBuffer = await fetch(resumeUrl).then((res) => res.arrayBuffer());
    const parsed = await pdfParse(pdfBuffer);
    const resumeText = parsed.text?.trim();

    if (!resumeText) {
      return res.status(422).json({
        success: false,
        message: "Could not extract text from resume.",
      });
    }

    const prompt = `
You are a resume formatter. Below is the raw resume text extracted from a PDF, and an HTML resume template.

Your job is to:
- Fill the HTML template using the data from the resume
- Replace placeholders like {{name}}, {{summary}}, {{experience}}, etc.
- Return valid HTML only, no extra text.

Resume Text:
-------------------------
${resumeText}
-------------------------

HTML Template:
-------------------------
${template}
-------------------------
`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are an expert resume HTML generator." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const html = response.data.choices?.[0]?.message?.content?.trim();

    // 1️⃣ Create a unique filename
    const filename = `resume-${uuidv4()}.pdf`;
    const outputPath = path.join("public", "converted-resumes", filename);

    // 2️⃣ Ensure folder exists
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    // 3️⃣ Generate the PDF from HTML
    pdf.create(html, { format: "A4" }).toFile(outputPath, (err, result) => {
      if (err) {
        console.error("PDF generation error:", err);
        return res.status(500).json({ success: false, message: "Failed to generate PDF" });
      }

      // 4️⃣ Return download link
      const fileUrl = `${req.protocol}://${req.get("host")}/converted-resumes/${filename}`;
      return res.status(200).json({
        success: true,
        convertedResume: html,
        downloadLink: fileUrl,
      });
    });

  } catch (err) {
    console.error("convertResume error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


export const generateCoverLetter = async (req, res) => {
  try {
    const { name, jobTitle, companyName, customMessage } = req.body;

    // console.log("Incoming Request:", { name, jobTitle, companyName, customMessage });

    if (!name || !jobTitle || !companyName) {
      return serverErrorResponse(res, 400, "All fields except customMessage are required");
    }

    const letter = await generateCoverLetterService({ name, jobTitle, companyName, customMessage });

    return successResponse(res, "Cover letter generated", { letter });
  } catch (err) {
    console.error("Cover letter generation failed:", err);
    return serverErrorResponse(res, 500, "Internal server error");
  }
};


