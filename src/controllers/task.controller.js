import {
  createTaskService,
  updateTaskService,
  deleteTaskService,
  getFilteredTasks,
} from "../services/task.service.js";
import {
  createTaskValidation,
  filterTaskValidation,
} from "../validation/task.validation.js";
import Task from "../models/task.model.js";
import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
  authorizationErrorResponse,
  validationErrorResponse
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
    return serverErrorResponse(res, error);
  }
};

export const updateTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    const taskId = req.params.id;
    const updatedTask = await updateTaskService(taskId, req.body, userId);

    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found or unauthorized" });
    }

    return successResponse(res, messages.ok, updatedTask);
  } catch (error) {
    console.error("Error updating task:", error);
    return serverErrorResponse(res, error);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const taskId = req.params.id;

    if (!userId) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    const deleted = await deleteTaskService(taskId, userId);

    if (!deleted) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    return successResponse(res, messages.ok, { message: "Task deleted successfully." });
  } catch (error) {
    console.error("Error deleting task:", error);
    return serverErrorResponse(res, error);
  }
};

export const filterTasks = async (req, res) => {
  try {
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
      isImportant: req.query.isImportant,
      time: req.query.time,
    };

    const tasks = await getFilteredTasks(userId, filters);
    return successResponse(res, messages.ok, tasks);
  } catch (error) {
    console.error("Filter Task Error:", error);
    return serverErrorResponse(res, error);
  }
};