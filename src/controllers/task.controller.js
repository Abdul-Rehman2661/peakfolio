import {
  createTaskService,
  updateTaskService,
  deleteTaskService,
  getFilteredTasks,
} from "../services/task.service.js";
import {
  createTaskValidation,
  updateTaskValidation,
  filterTaskValidation,
} from "../validation/task.validation.js";
import Task from "../models/task.model.js";
import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
  authorizationErrorResponse,
  validationErrorResponse, badRequestErrorResponse, notFoundResponse
} from "../utilities/response.js";

export const createTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    const body = { ...req.body };

    if (body.customStats) {
      try {
        if (typeof body.customStats === "string") {
          body.customStats = JSON.parse(body.customStats);
        }
      } catch (e) {
        return validationErrorResponse(res, [
          {
            field: "customStats",
            message: "Invalid JSON format in customStats",
          },
        ]);
      }
    }

    const task = await createTaskService(body, userId, req.file);
    return successResponse(res, messages.ok, task);
  } catch (error) {
    console.error("Error creating task:", error);
    return serverErrorResponse(res, messages.CreatTaskErr);
  }
};

export const updateTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return authorizationErrorResponse(res, messages.unauthorized);
    }
    const taskId = req.params.id;

    const updates = { ...req.body };
      // ✅ Handle customStats
        if (req.body.customStats) {
          try {
            updates.customStats = JSON.parse(req.body.customStats);
          } catch (err) {
            console.error("❌ Invalid customStats JSON:", err);
            return serverErrorResponse(res, "Invalid customStats JSON format");
          }
        }

    const updatedTask = await updateTaskService(taskId, updates, userId, req.file);

    if (!updatedTask) {
      return serverErrorResponse(res, messages.NotFound);
    }

    return successResponse(res, messages.taskUpdated, updatedTask);
  } catch (err) {
    return badRequestErrorResponse(res, messages.somethingWentWrong);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const taskId = req.params.id;

    if (!userId) {
      return authorizationErrorResponse(res, messages.NotFound);
    }

    const deleted = await deleteTaskService(taskId, userId);

    if (!deleted) {
      return authorizationErrorResponse(res, messages.NotFound);
    }

    return successResponse(res, messages.Deletetask);
  } catch (error) {
    return serverErrorResponse(res, messages.Deletetask);
  }
};

export const filterTasks = async (req, res) => {
  try {
    console.log("in api");
    const userId = req.user?.userId;
    if (!userId) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    const { error } = filterTaskValidation(req.query);
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const filters = {
      isCompleted: req.query.isCompleted,
      isImportant: req.query.isImportant==="Important"?true:false,
      time: req.query.time,
    };

    const tasks = await getFilteredTasks(userId, filters);
    return successResponse(res, messages.ok, tasks);
  } catch (error) {
    return serverErrorResponse(res, messages.FilterTaskErr);
  }
};
