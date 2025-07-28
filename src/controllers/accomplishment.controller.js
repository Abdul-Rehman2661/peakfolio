import { createAccomplishmentService } from "../services/accomplishment.service.js";
import { successResponse, serverErrorResponse } from "../utilities/response.js";
import { updateAccomplishmentService } from "../services/accomplishment.service.js";
import { updateAccomplishmentSchema } from "../validation/accomplishment.validation.js";
import messages from "../utilities/messages.js";
import imagekit from "../utilities/imagekit.js"; 
import path from "path"

export const createAccomplishment = async (req, res) => {
  try {
    const files = req.files || [];
    const userId = req.user?._id;
    const attachments = [];

    for (const file of files) {
      const uploaded = await imagekit(
        file,
        `accomplishment_${userId}_${Date.now()}${path.extname(file.originalname)}`,
        `/todoApp/users/accomplishments`
      );
      attachments.push(uploaded.url); 
    }

    if (req.body.customStats && typeof req.body.customStats === "string") {
      try {
        req.body.customStats = JSON.parse(req.body.customStats);
      } catch (e) {
        return serverErrorResponse(res, messages.customStats);
      }
    }

    const accomplishment = await createAccomplishmentService(req, attachments);
    return successResponse(res, messages.ok, accomplishment); // will include attachment URLs
  } catch (error) {
    console.error("Accomplishment creation error:", error);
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
    const userId = req.user?._id;

    const attachments = [];

    if (files.length > 0) {
      for (const file of files) {
        const uploaded = await imagekit(
          file,
          `accomplishment_${userId}_${Date.now()}${path.extname(file.originalname)}`,
          `/todoApp/users/accomplishments`
        );
        attachments.push(uploaded.url); // only URL is stored
      }
    }

    const updated = await updateAccomplishmentService(id, value, attachments);
    if (!updated) return serverErrorResponse(res, messages.NotFound);

    return successResponse(res, messages.updateSuccess, updated);
  } catch (error) {
    console.error("Update Error:", error);
    return serverErrorResponse(res, messages.AccomplishmentUpdateErr);
  }
};
