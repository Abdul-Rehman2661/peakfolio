import Accomplishment from "../models/accomplishment.model.js";

export const createAccomplishmentService = async (req, attachments = []) => {
  const data = req.body;
  data.createdBy = req.user._id;
  data.attachments = attachments;
  return await Accomplishment.create(data);
};

export const updateAccomplishmentService = async (id, updates, attachments) => {
    const existing = await Accomplishment.findById(id);
    if (!existing) return null;
  
    if (attachments.length > 0) {
      if (!Array.isArray(existing.attachFile)) {
        existing.attachFile = [];
      }
      existing.attachFile.push(...attachments);
    }
  
    for (const key in updates) {
      existing[key] = updates[key];
    }
  
    return await existing.save();
  };

  