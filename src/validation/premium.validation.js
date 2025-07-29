import Joi from "joi";

export const createPremiumFeatureSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().positive().required(),
  features: Joi.array().items(Joi.string()).required(),
  description: Joi.string().required(),
  isActive: Joi.boolean()
});
