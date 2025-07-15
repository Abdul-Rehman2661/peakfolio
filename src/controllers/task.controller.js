import {
  createTaskService,
  updateTaskService,
  deleteTaskById,
  getFilteredTasksService,
} from "../services/task.service.js";

import {
  createTaskValidation,
  updateTaskValidation,
} from "../validation/task.validation.js";

import messages from "../utilities/messages.js";
import {
  successResponse,
  badRequestErrorResponse,
  notFoundResponse,
  serverErrorResponse,
  authorizationErrorResponse,
} from "../utilities/response.js";

export const createTask = async (req, res) => {
  const { error } = createTaskValidation(req.body);
  if (error) return badRequestErrorResponse(res, error.message);

  try {
    const task = await createTaskService(req.body, req.user.userId, req.file);
    return successResponse(res, messages.taskCreated, { task });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const updateTask = async (req, res) => {
  const { error } = updateTaskValidation(req.body);
  if (error) return badRequestErrorResponse(res, error.message);

  try {
    const result = await updateTaskService(req.params.id, req.body, req.user.userId, req.file);

    if (result === "NOT_FOUND") return notFoundResponse(res, messages.taskNotFound);
    if (result === "FORBIDDEN") return authorizationErrorResponse(res, messages.forbiddenTask);

    return successResponse(res, messages.taskUpdated, { task: result });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const result = await deleteTaskById(req.params.id, req.user.userId);

    if (result === "NOT_FOUND") return notFoundResponse(res, messages.taskNotFound);
    if (result === "FORBIDDEN") return authorizationErrorResponse(res, messages.forbiddenTask);

    return successResponse(res, messages.taskDeleted);
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const getFilteredTasks = async (req, res) => {
  try {
    const tasks = await getFilteredTasksService(req.query, req.user.userId);
    return successResponse(res, messages.ok, { tasks });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};
