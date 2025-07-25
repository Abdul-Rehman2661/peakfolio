import Task from "../models/task.model.js";
// import { updateCategoryStats } from "../utilities/updateCategory.js";
import { addActivity } from "../services/recentActivity.service.js";
import Category from "../models/category.model.js";
import dayjs from "dayjs";
import path from "path";
import fs from "fs";

export const createTaskService = async (taskBody, userId, file) => {
  const { userId: _remove, ...cleanedBody } = taskBody;

  // ✅ Build task data
  const taskData = {
    ...cleanedBody,
    user: userId,
  };

  if (file) {
    taskData.attachment = file.filename;
  }

  // ✅ Save task
  const task = new Task(taskData);
  await task.save();

  // ✅ Check completion status
  const isComplete = task.isCompleted === "complete";

  // ✅ Log activity
  await addActivity(
    userId,
    "Task Completed",
    `You completed task '${task.title}'`
  );

  return task;
};

// ✅ Update category stats safely
export const updateCategoryStats = async ({
  categoryId,
  incGoal,
  incAchievement,
}) => {
  // Debug: Log input
  console.log("Updating category stats with:", {
    categoryId,
    incGoal,
    incAchievement,
  });

  // Only update known fields
  await Category.updateOne(
    { _id: categoryId },
    {
      $inc: {
        goals: incGoal || 0,
        achievements: incAchievement || 0,
      },
    },
    { upsert: false, strict: true } // ❗ strict = true is default, no need for userId
  );
};

export const findTaskById = async (taskId) => {
  return await Task.findById(taskId);
};

export const updateTaskService = async (taskId, updates, userId) => {
  try {
    const task = await Task.findOne({ _id: taskId, user: userId });
    if (!task) return null;

    // Only allow updates on valid schema fields
    const allowedFields = [
      "title",
      "category",
      "isImportant",
      "description",
      "isCompleted",
      "privateNote",
      "customStats",
      "attachment",
    ];

    for (const key of Object.keys(updates)) {
      if (!allowedFields.includes(key)) continue;

      if (key === "customStats") {
        let parsedStats = updates[key];

        // Handle stringified JSON input
        if (typeof parsedStats === "string") {
          try {
            parsedStats = JSON.parse(parsedStats);
          } catch (e) {
            console.error("Invalid JSON for customStats:", updates[key]);
            continue; // Skip this field if parsing fails
          }
        }

        if (Array.isArray(parsedStats)) {
          task.customStats = parsedStats;
          task.markModified("customStats"); // Ensure mongoose detects the change
        } else {
          console.warn("customStats is not an array. Skipped.");
        }
      } else {
        task[key] = updates[key];
      }
    }

    await task.save();
    return task;
  } catch (error) {
    console.error("Error in updateTaskService:", error);
    throw new Error("Failed to update task.");
  }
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

  // isCompleted: 'All' | 'Pending' | 'Complete'
  if (filters.isCompleted && filters.isCompleted !== "All") {
    query.isCompleted = filters.isCompleted;
  }

  // isImportant: 'All' | 'true'
  if (filters.isImportant && filters.isImportant !== "All") {
    query.isImportant = filters.isImportant === "true";
  }

  // time: 'recent' | 'month' | 'year' | 'all'
  const now = dayjs();
  switch ((filters.time || "").toLowerCase()) {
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
      // no filter on createdAt
      break;
  }

  return await Task.find(query).sort({ createdAt: -1 });
};

export const countUserTasks = async (userId, status) => {
  const baseFilter = { user: userId };
  if (status === "Pending" || status === "Complete") {
    baseFilter.isCompleted = status;
  }

  return await Task.countDocuments(baseFilter);
};
