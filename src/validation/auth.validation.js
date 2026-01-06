import Joi from "joi";


export const signupValidation = (data) => {
  return Joi.object({
    email: Joi.string().email().required().label("email"),
    fullName: Joi.string().required().label("fullName"),
    password: Joi.string().min(6).required().label("password"),
    location: Joi.string().optional(),
    description: Joi.string().optional(),
    phone: Joi.string().optional(),
    resume: Joi.string().optional(),
    profileImage: Joi.string().optional(),
  })
    .unknown(true) 
    .validate(data, { abortEarly: false });
};



export const loginValidation = (data) => {
  return Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }).validate(data);
};


export const userUpdateSchema = Joi.object({
  fullName: Joi.string().optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().allow("").optional(),
  selectedPackage: Joi.string().allow("").optional(),
  packageExpireyDate: Joi.date().allow(null).optional(),
  password: Joi.string().min(6).optional().label("password"),
  profileImage: Joi.string().allow("").optional(), 
  location: Joi.string().allow("").optional(),
  description: Joi.string().allow("").optional(),
  darkMode: Joi.boolean().optional(),
  primaryColor: Joi.string().allow("").optional(),
  secondaryColor: Joi.string().allow("").optional(),
  resume: Joi.string().allow("").optional(),
  showActivity: Joi.boolean().optional(),
  backgroundImage: Joi.string().allow("").optional(),
  categories: Joi.array().items(Joi.string()).optional(),
  statistics: Joi.array().items(Joi.string()).optional(),
  notifications: Joi.object({
    achievementsReminders: Joi.boolean().optional(),
    goalDeadlines: Joi.boolean().optional(),
  }).optional()
});