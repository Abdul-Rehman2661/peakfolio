import { resumeValidation } from "../validation/resume.validation.js";
import { generateResumeMarkdown } from "../services/resume.service.js";

import messages from "../utilities/messages.js";
import {
  successResponse,
  badRequestErrorResponse,
  serverErrorResponse,
} from "../utilities/response.js";

export const generateResume = async (req, res) => {
  try {
    const { error } = resumeValidation(req.body);
    if (error) {
      return badRequestErrorResponse(res, messages.empytyField + " " + error.details[0].context.label);
    }

    const { markdown, html } = await generateResumeMarkdown(req.body);

    if (req.query.format === "html") {
      return res.status(200).send(html); 
    }

    return successResponse(res, messages.success, { resume: markdown });
  } catch (error) {
    return serverErrorResponse(res, messages.GenerateResumeErr);
  }
};
