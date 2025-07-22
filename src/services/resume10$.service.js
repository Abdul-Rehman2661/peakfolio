import axios from "axios";

export const generateResumeService = async (resume, template) => {
  const prompt = `
You are a professional resume designer. Convert the following resume into this format: ${template}.
Resume:
${resume}
`;

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "openai/gpt-4o", // or your selected model
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const aiResponse = response?.data?.choices?.[0]?.message?.content;
  if (!aiResponse) throw new Error("Failed to generate resume");

  return aiResponse.trim();
};
