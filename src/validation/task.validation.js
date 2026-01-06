import Joi from "joi";

export const createTaskValidation = (data) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    isImportant: Joi.boolean().optional(),
    description: Joi.string().optional(),
    isCompleted: Joi.string().allow("").optional(),
    completed: Joi.boolean().allow("").optional(),
    completionDetails: Joi.string().optional(),
    privateNote: Joi.string().optional(),
    category: Joi.string().optional(),
    customStats: Joi.alternatives()
      .try(Joi.string(), Joi.array().items(Joi.object()))
      .optional(),
    attachment: Joi.string().optional(),
  });
  return schema.validate(data);
};

export const updateTaskValidation = Joi.object({
  title: Joi.string().trim(),
  category: Joi.string(),
  isImportant: Joi.boolean(),
  description: Joi.string().allow(""),
  isCompleted: Joi.string().allow("").optional(),
  completed: Joi.boolean().allow("").optional(),
  completionDetails: Joi.string().optional(),
  privateNote: Joi.string().allow(""),
  customStats: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      value: Joi.string().required(),
    })
  ),
  attachment: Joi.string(),
});



export const filterTaskValidation = (query) => {
  const schema = Joi.object({
    isCompleted: Joi.string().allow("").optional(),
    isImportant: Joi.string().valid("All", "true").optional(),
    time: Joi.string().valid("all", "recent", "month", "year").optional(),
  });

  return schema.validate(query);
};
