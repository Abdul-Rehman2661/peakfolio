import axios from 'axios';
import { openRouterConfig } from '../utilities/openRouter.js';
import fs from 'fs/promises';
import Resume from "../models/resume.model.js";
import User from "../models/user.model.js"
import { chargeCustomer } from "../lib/stripe.js";
import { checkConversionStatus } from "./fileService.js"; 

export const convertWithOpenRouter = async (filePath, templateId) => {
  try {
    // 1. Read the file
    const fileContent = await fs.readFile(filePath);
    const base64File = fileContent.toString('base64');

    // 2. Prepare the request payload
    const payload = {
      file: base64File,
      template_id: templateId,
      options: {
        format: 'pdf',
        quality: 'high'
      }
    };

    console.log('Sending to OpenRouter:', { 
      templateId,
      fileSize: fileContent.length 
    });

    // 3. Make the API call
    const response = await axios.post(
      `${openRouterConfig.baseUrl}${openRouterConfig.endpoints.convert}`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${openRouterConfig.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 30000 // 30 seconds timeout
      }
    );

    // 4. Verify the response
    if (!response.data?.file) {
      throw new Error('No file data in OpenRouter response');
    }

    return {
      convertedFile: Buffer.from(response.data.file, 'base64'),
      originalFormat: response.data.original_format || 'unknown',
      pages: response.data.pages || 1
    };

  } catch (error) {
    console.error('OpenRouter Conversion Error:', {
      error: error.response?.data || error.message,
      status: error.response?.status,
      headers: error.response?.headers
    });
    throw new Error(`OpenRouter conversion failed: ${error.response?.data?.message || error.message}`);
  }
};

export const payForResume = async (userId, fileId) => {
  const resumeStatus = await checkConversionStatus(fileId);

  if (!resumeStatus || resumeStatus.status !== "completed") {
    throw new Error("Resume not ready for download");
  }

  const alreadyPaid = await Resume.findOne({ userId, fileId });
  if (alreadyPaid) {
    return { alreadyPaid: true, downloadUrl: resumeStatus.downloadUrl };
  }

  const user = await User.findById(userId);
  if (!user?.stripeCustomerId) throw new Error("Stripe customer not found"); 
  const paymentIntent = await chargeCustomer(userId, user.stripeCustomerId, 1000); // $10 = 1000 cents

  await Resume.create({
    userId,
    fileId,
    amountPaid: 10,
    paymentIntentId: paymentIntent.id,
  });

  return {
    alreadyPaid: false,
    downloadUrl: resumeStatus.downloadUrl,
  };
};

export const generateCoverLetterService = async ({ name, jobTitle, companyName, customMessage }) => {
  const prompt = `
You are a professional cover letter writer.
Generate a personalized cover letter for the following details:

Name: ${name}
Job Title: ${jobTitle}
Company Name: ${companyName}
Custom Message: ${customMessage || "No additional message"}

The tone should be professional and tailored to the job role.
  `.trim();

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions", 
      {
        model: "openai/gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 
          "Content-Type": "application/json"
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (err) {
    console.error("❌ OpenRouter API failed:", err.response?.data || err.message);
    throw err;
  }
};;

