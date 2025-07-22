import Joi from "joi";

export const createTemplateSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  previewUrl: Joi.string().uri().required(),
  isActive: Joi.boolean()
});
