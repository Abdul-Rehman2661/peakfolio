import Joi from "joi";

export const updateAccomplishmentSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().optional(),
  date: Joi.date().optional(),
  customStats: Joi.alternatives().try(Joi.array(), Joi.string()).optional(),
});
