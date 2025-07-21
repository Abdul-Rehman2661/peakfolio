import {
  createTaskService,
  updateTaskService,
  deleteTaskService,
  getFilteredTasks,
} from "../services/task.service.js";

import {
  createTaskValidation,
  updateTaskValidation,
} from "../validation/task.validation.js";
import Task from "../models/task.model.js";
import messages from "../utilities/messages.js";
import {
  successResponse,
  serverErrorResponse,
  authorizationErrorResponse,
} from "../utilities/response.js";

export const createTask = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    const task = await createTaskService(req.body, userId, req.file);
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
      return res.status(404).json({ message: "Task not found or not authorized." });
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

    const filters = {
      isImportant: req.query.isImportant,
      isCompleted: req.query.isCompleted,
      time: req.query.time,
    };

    const tasks = await getFilteredTasks(userId, filters);
    return successResponse(res, messages.ok, tasks);
  } catch (error) {
    console.error("Error filtering tasks:", error);
    return serverErrorResponse(res, error);
  }
};
