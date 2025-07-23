export default class ResumeService {
  constructor(openRouterApiKey) {
    this.openRouterApiKey = openRouterApiKey;
  }

  async extractTextFromPDF(filePath) {
    // In a real implementation, you would use a PDF parsing library
    // This is a mock implementation
    return new Promise((resolve) => {
      // Simulate reading PDF content
      setTimeout(() => {
        const mockContent = "John Doe\nSoftware Engineer\n5 years experience...";
        resolve(mockContent);
      }, 500);
    });
  }

  async convertResumeWithOpenRouter(resumeText, template) {
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: "anthropic/claude-2", // or any other suitable model
          messages: [
            {
              role: "system",
              content: `You are a professional resume writer. Convert the following resume into the ${template} template format. Maintain all important information while reformatting.`
            },
            {
              role: "user",
              content: resumeText
            }
          ]
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openRouterApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenRouter API error:', error);
      throw new Error(RESUME.PROCESSING_ERROR);
    }
  }

  async processResume(file, template) {
    try {
      // Extract text from PDF
      const resumeText = await this.extractTextFromPDF(file.path);
      
      // Convert using OpenRouter
      const convertedResume = await this.convertResumeWithOpenRouter(resumeText, template);
      
      // Clean up - delete the uploaded file after processing
      fs.unlinkSync(file.path);
      
      return convertedResume;
    } catch (error) {
      // Ensure file is deleted even if processing fails
      if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw error;
    }
  }
}