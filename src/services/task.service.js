import Task from "../models/task.model.js";
import dayjs from "dayjs";

export const createTaskService = async (taskBody, userId, file) => {
  const taskData = {
    ...taskBody,
    user: userId,
  };

  if (file) {
    taskData.attachment = file.filename; 
  }

  const task = new Task(taskData);
  await task.save();
  return task;
};


export const findTaskById = async (taskId) => {
  return await Task.findById(taskId);
};

export const updateTaskService = async (taskId, updates, userId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) {
    return null; 
  }
  Object.keys(updates).forEach((key) => {
    if (key !== "user") {
      task[key] = updates[key];
    }
  });

  await task.save();
  return task;
};

export const deleteTaskService = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });

  if (!task) return null;
  if (task.attachment) {
    const filePath = path.join("uploads", task.attachment);
    fs.unlink(filePath, (err) => {
      if (err) console.warn("File delete error:", err.message);
    });
  }

  await Task.deleteOne({ _id: taskId });
  return true;
};

export const getFilteredTasks = async (userId, filters) => {
  const query = { user: userId };

  if (filters.isImportant !== undefined) {
    query.isImportant = filters.isImportant === "true";
  }

  if (filters.isCompleted !== undefined) {
    query.isCompleted = filters.isCompleted === "true";
  }
  const now = dayjs();

  switch (filters.time) {
    case "recent":
      query.createdAt = { $gte: now.subtract(7, "day").toDate() };
      break;
    case "month":
      query.createdAt = {
        $gte: now.startOf("month").toDate(),
        $lte: now.endOf("month").toDate(),
      };
      break;
    case "year":
      query.createdAt = {
        $gte: now.startOf("year").toDate(),
        $lte: now.endOf("year").toDate(),
      };
      break;
    case "all":
    default:
      break;
  }

  return await Task.find(query).sort({ createdAt: -1 });
};

export const countUserTasks = async (userId, status) => {
  const baseFilter = { user: userId };
  if (status === true || status === false) baseFilter.isCompleted = status;
  return await Task.countDocuments(baseFilter);
};
