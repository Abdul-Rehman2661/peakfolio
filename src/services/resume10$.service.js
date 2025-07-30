import axios from 'axios';
import { openRouterConfig } from '../utilities/openRouter.js';
import fs from 'fs';
import Resume from "../models/resume.model.js";
import User from "../models/user.model.js"
import { chargeCustomer } from "../lib/stripe.js";

import FormData from 'form-data';




export const openRouterConfigure = {
  baseUrl: "https://openrouter.ai/api", 
  apiKey: process.env.OPENAI_API_KEY,    
};

export const convertWithOpenRouter = async (resumeText, templateName) => {
  try {
    const prompt = `
You are a professional resume formatter. I will give you the raw resume content, and you must convert it to a "${templateName}" style template. Keep formatting clean and professional. Do not include irrelevant content. Only return the resume content in formatted plain text (no HTML).

Resume Content:
${resumeText}
`;

    const response = await axios.post(
      `${openRouterConfigure.baseUrl}/v1/chat/completions`,
      {
        model: "openai/gpt-4", // or any available model
        messages: [
          {
            role: "system",
            content: "You are a resume formatting expert.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${openRouterConfigure.apiKey}`,
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("OpenRouter Conversion Error:", error?.response?.data || error);
    throw new Error("OpenRouter conversion failed");
  }
};


// export const payForResume = async (userId, fileId, amount) => {
//   const resumeStatus = await checkConversionStatus(fileId);

//   if (!resumeStatus || resumeStatus.status !== "completed") {
//     throw new Error("Resume not ready for download");
//   }

//   const alreadyPaid = await Resume.findOne({ userId, fileId });
//   if (alreadyPaid) {
//     return { alreadyPaid: true, downloadUrl: resumeStatus.downloadUrl };
//   }

//   const user = await User.findById(userId);
//   if (!user?.stripeCustomerId) throw new Error("Stripe customer not found");

//   const paymentIntent = await chargeCustomer(userId, user.stripeCustomerId, amount);

//   await Resume.create({
//     userId,
//     fileId,
//     amountPaid: amount * 100, 
//     paymentIntentId: paymentIntent.id,
//   });

//   return {
//     alreadyPaid: false,
//     downloadUrl: resumeStatus.downloadUrl,
//   };
// };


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
    console.error(" OpenRouter API failed:", err.response?.data || err.message);
    throw err;
  }
};;
