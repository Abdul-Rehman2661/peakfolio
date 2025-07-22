import { generateResumeService } from "../services/resume10$.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import messages from "../utilities/messages.js";

export const generateResumeController = async (req, res) => {
  try {
    const { resume, template } = req.body;
    const generatedResume = await generateResumeService(resume, template);
    return successResponse(res, messages.resumeGenerated, generatedResume);
  } catch (error) {
    return serverErrorResponse(res, error.message || messages.serverError);
  }
};
