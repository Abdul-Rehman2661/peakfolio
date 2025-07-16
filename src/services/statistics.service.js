import Task from "../models/task.model.js";

export const getUserTaskStats = async (userId) => {
  const total = await Task.countDocuments({ user: userId });
  const completed = await Task.countDocuments({ user: userId, isCompleted: true });
  const incomplete = await Task.countDocuments({ user: userId, isCompleted: false });

  return {
    totalTasks: total,
    completedTasks: completed,
    incompleteTasks: incomplete,
  };
};
