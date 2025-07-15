import axios from "axios";
import { marked } from "marked";

export const generateResumeMarkdown = async ({ fullName, skills, experience, education }) => {
  const prompt = `
Generate a professional resume for the following user in Markdown format. Include the following sections with proper headings and bullet points:

- Full Name: ${fullName}
- Contact Information: (email and phone)
- Summary
- Skills (with explanations)
- Experience (title, company, date, bullet list of tasks)
- Education (degree, university, year)
- Certifications
- Languages
- Awards & Honors
- Projects (with links if possible)

Return only the markdown content. Do NOT wrap it inside a code block or use triple backticks.
`;

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "mistralai/mistral-7b-instruct",
      messages: [
        { role: "system", content: "You are a professional resume generator." },
        { role: "user", content: prompt },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  let resume = response.data.choices[0].message.content;

  if (resume.startsWith("```markdown") && resume.endsWith("```")) {
    resume = resume.replace(/^```markdown\s*/, "").replace(/```$/, "").trim();
  } else if (resume.startsWith("```") && resume.endsWith("```")) {
    resume = resume.replace(/^```\s*/, "").replace(/```$/, "").trim();
  }

  const html = marked(resume);

  return { markdown: resume, html };
};
