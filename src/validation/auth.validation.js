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
  phone: Joi.string().optional(),
  profileImage: Joi.string().optional(), 
  location: Joi.string().optional(),
  description: Joi.string().optional(),
  darkMode: Joi.boolean().optional(),
  primaryColor: Joi.string().optional(),
  secondaryColor: Joi.string().optional(),
  resume: Joi.string().optional(),
  showActivity: Joi.boolean().optional(),
  backgroundImage: Joi.string().optional(),
  categories: Joi.array().items(Joi.string()).optional(),
  statistics: Joi.array().items(Joi.string()).optional(),
  notifications: Joi.object({
    achievementsReminders: Joi.boolean().optional(),
    goalDeadlines: Joi.boolean().optional(),
  }).optional()
});