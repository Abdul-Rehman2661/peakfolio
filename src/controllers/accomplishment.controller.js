import { createAccomplishmentService } from "../services/accomplishment.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import { updateAccomplishmentService } from "../services/accomplishment.service.js";
import { updateAccomplishmentSchema } from "../validation/accomplishment.validation.js";
import messages from "../utilities/messages.js";

export const createAccomplishment = async (req, res) => {
  try {
    const files = req.files || [];
    const attachments = files.map(file => `/uploads/${file.filename}`);

    if (req.body.customStats && typeof req.body.customStats === 'string') {
      try {
        req.body.customStats = JSON.parse(req.body.customStats);
      } catch (e) {
        return serverErrorResponse(res, messages.customStats);
      }
    }

    const accomplishment = await createAccomplishmentService(req, attachments);
    return successResponse(res, messages.ok, accomplishment);
  } catch (error) {
    return serverErrorResponse(res, messages.AccomplishmentErr);
  }
};


export const updateAccomplishment = async (req, res) => {
    try {
      const { id } = req.params;
  
      if (req.body.customStats && typeof req.body.customStats === "string") {
        try {
          req.body.customStats = JSON.parse(req.body.customStats);
        } catch (err) {
          return serverErrorResponse(res, messages.customStats);
        }
      }
  
      const { error, value } = updateAccomplishmentSchema.validate(req.body);
      if (error) return serverErrorResponse(res, error.details[0].message);
  
      const files = req.files || [];
      const attachments = files.map((file) => `/uploads/${file.filename}`);
  
      const updated = await updateAccomplishmentService(id, value, attachments);
      if (!updated) return serverErrorResponse(res, messages.NotFound);
  
      return successResponse(res, messages.updateSuccess, updated);
    } catch (error) {
      console.error("Update Error:", error);
      return serverErrorResponse(res, messages.AccomplishmentUpdateErr);
    }
  };
