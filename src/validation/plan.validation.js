import Joi from "joi";

export const subscribePlanValidation = (data) => {
  const schema = Joi.object({
    planType: Joi.string().valid("free", "pro", "enterprise").required(),
  });

  return schema.validate(data);
};
