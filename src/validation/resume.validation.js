import Joi from "joi";

export const resumeValidation = (data) => {
  const schema = Joi.object({
    fullName: Joi.string().required().label("Full Name"),
    skills: Joi.string().required().label("Skills"),
    experience: Joi.string().required().label("Experience"),
    education: Joi.string().required().label("Education"),
  });

  return schema.validate(data);
};
