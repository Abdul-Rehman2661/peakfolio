import Joi from "joi";

export const createTaskValidation = (data) => {
  const schema = Joi.object({
    title: Joi.string().required(),
    isImportant: Joi.boolean().optional(),
    description: Joi.string().optional(),
    isCompleted: Joi.string().valid('Pending', 'Complete').optional(),
    privateNote: Joi.string().optional(),
    category: Joi.string().optional(),
    customStats: Joi.alternatives()
      .try(Joi.string(), Joi.array().items(Joi.object()))
      .optional(),
    attachment: Joi.string().optional(),
  });
  return schema.validate(data);
};

export const updateTaskValidation = (data) => {
  const schema = Joi.object({
    title: Joi.string().optional(),
    isImportant: Joi.boolean().optional(),
    isCompleted: Joi.string().valid('Pending', 'Complete').optional(),  
    description: Joi.string().optional(),
    privateNote: Joi.string().optional(),
    customStats: Joi.alternatives()
      .try(Joi.string(), Joi.array().items(Joi.object()))
      .optional(),
    attachment: Joi.string().optional(),
  });
  return schema.validate(data);
};

// export const filterTaskValidation = (data) => {
//   const schema = Joi.object({
//     status: Joi.string().valid("all", "completed", "pending").optional(),
//     important: Joi.string().valid("all", "important").optional(),
//     time: Joi.string().valid("all", "recent", "thisMonth", "thisYear").optional(),
//   });
//   return schema.validate(data);
// };

export const filterTaskValidation = (query) => {
  const schema = Joi.object({
    isCompleted: Joi.string().valid("All", "pending", "complete").optional(),
    isImportant: Joi.string().valid("All", "true").optional(),
    time: Joi.string().valid("all", "recent", "month", "year").optional(),
  });

  return schema.validate(query);
};
