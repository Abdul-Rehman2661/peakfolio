import axios from "axios";

export const generateResume = async (req, res) => {
  try {
    const { fullName, skills, experience, education } = req.body;

    if (!fullName || !skills || !experience || !education) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const prompt = `
Create a professional resume with the following information:

Name: ${fullName}
Skills: ${skills.join(", ")}
Experience: ${experience}
Education: ${education}

Structure it with proper sections: Summary, Skills, Experience, Education.
`;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "mistralai/mistral-7b-instruct", 
        messages: [
          { role: "system", content: "You are a professional resume generator." },
          { role: "user", content: prompt },
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const resume = response.data.choices[0].message.content;
    res.status(200).json({ resume });

  } catch (error) {
    console.error("Error generating resume:", error.response?.data || error.message);
    res.status(500).json({ message: "Failed to generate resume", error: error.response?.data });
  }
};
