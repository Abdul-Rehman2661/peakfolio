import { validationErrorResponse } from "../utilities/response.js";
import { validateResumeInput} from "../validation/resume10$.validation.js"
import ResumeService from "../services/resume10$.service.js"

const resumeService = new ResumeService(process.env.OPENAI_API_KEY);

export const uploadResume = async (req, res) => {
  try {
    const { template } = req.body;
    const { file } = req;
    
    // Validate input - fixed to use validateResumeInput instead of validationErrorResponse
    const { errors, isValid } = validateResumeInput(file, template);
    if (!isValid) {
      return responses.error(res, errors);
    }
    
    // Process resume
    const convertedResume = await resumeService.processResume(file, template);
    
    // Return success response
    return responses.success(res, RESUME.UPLOAD_SUCCESS, { convertedResume });
  } catch (error) {
    console.error('Resume processing error:', error);
    if (error.message === RESUME.PROCESSING_ERROR) {
      return responses.error(res, error.message, 500);
    }
    return responses.serverError(res);
  }
};