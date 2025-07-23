import axios from "axios";

export const generateResumeWithTemplate = async (extractedText, selectedTemplate) => {
  const prompt = `Reformat the following resume into a professional resume using the "${selectedTemplate}" layout. Keep it clean and structured:\n\n${extractedText}`;

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "openai/gpt-4", // or another model available on OpenRouter
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.choices[0].message.content;
};
