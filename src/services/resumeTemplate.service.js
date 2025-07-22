import ResumeTemplate from "../models/ResumeTemplate.model.js";

export const createTemplate = async (data) => {
  return await ResumeTemplate.create(data);
};

export const getAllTemplates = async () => {
  return await ResumeTemplate.find({ isActive: true });
};

export const getTemplateById = async (id) => {
  return await ResumeTemplate.findById(id);
};
