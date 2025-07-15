// task.service.js
import Task from "../models/task.model.js";

export const createTaskService = async (taskData) => {
  const task = new Task(taskData);
  await task.save();
  return task;
};

export const findTaskById = async (taskId) => {
  return await Task.findById(taskId);
};

export const updateTaskService = async (task) => {
  await task.save();
  return task;
};

export const deleteTaskById = async (task) => {
  await task.deleteOne();
};

export const getFilteredTasksService = async (filter) => {
  return await Task.find(filter).sort({ createdAt: -1 });
};

export const countUserTasks = async (userId, status) => {
  const baseFilter = { user: userId };
  if (status === true || status === false) baseFilter.isCompleted = status;
  return await Task.countDocuments(baseFilter);
};
