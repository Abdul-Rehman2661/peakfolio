import Joi from "joi";
import { serverErrorResponse } from "../utilities/response.js";
import messages from "../utilities/messages.js";

const schema = Joi.object({
  resume: Joi.string().required().messages({
    "any.required": "Resume is required",
    "string.base": "Resume must be a string"
  }),
  template: Joi.string().required().messages({
    "any.required": "Template is required",
    "string.base": "Template must be a string"
  }),
});

export const validateGenerateResume = (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((err) => ({
      field: err.context.key,
      message: err.message,
    }));
    return serverErrorResponse(res, messages.validationError, errors, 422);
  }
  next();
};
