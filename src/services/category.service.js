import Task from "../models/task.model.js";

export const getCategoryStatsService = async (userId) => {
  const tasks = await Task.find({ user: userId });

  const statsMap = {};

  tasks.forEach(task => {
    const category = task.category || "Uncategorized";

    if (!statsMap[category]) {
      statsMap[category] = {
        category,
        goals: 0,
        achievements: 0
      };
    }

    statsMap[category].goals += 1;
    if (task.isCompleted === "complete") {
      statsMap[category].achievements += 1;
    }
  });

  return Object.values(statsMap); // Convert object to array
};