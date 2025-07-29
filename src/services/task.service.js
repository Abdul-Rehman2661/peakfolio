import Task from "../models/task.model.js";
// import { updateCategoryStats } from "../utilities/updateCategory.js";
import { addActivity } from "../services/recentActivity.service.js";
import Category from "../models/category.model.js";
import dayjs from "dayjs";
import path from "path";
import fs from "fs";
import uploadFileToImageKit from "../utilities/imagekit.js"; // adjust path if needed

export const createTaskService = async (taskBody, userId, file) => {
  const { userId: _remove, ...cleanedBody } = taskBody;

  const taskData = {
    ...cleanedBody,
    user: userId,
  };

  if (file) {
    const uploadResponse = await uploadFileToImageKit(file, file.filename, "/Tasks");
    taskData.attachment = uploadResponse.url; // Save ImageKit URL
  }

  const task = new Task(taskData);
  await task.save();

  const category = await Category.findOne({ _id: task.category, user: userId });
  if (category) {
    category.goals += 1;
    await category.save();
  }

  await addActivity(userId, "Task Created", `You created task '${task.title}'`);

  return task;
};

 export const updateCategoryStats = async ({ categoryId, incGoal, incAchievement }) => {

  console.log("Updating category stats with:", { categoryId, incGoal, incAchievement });


  await Category.updateOne(
    { _id: categoryId },
    {
      $inc: {
        goals: incGoal || 0,
        achievements: incAchievement || 0,
      },
    },
    { upsert: false, strict: true } 
  );
};

export const findTaskById = async (taskId) => {
  return await Task.findById(taskId);
};

export const updateTaskService = async (taskId, updates, userId, file) => {
  try {
    const task = await Task.findOne({ _id: taskId, user: userId });
    if (!task) return null;

    // Upload attachment if file is provided
    if (file) {
      const imagekitResult = await uploadFileToImageKit(file, file.originalname, "TaskAttachments");
      updates.attachment = imagekitResult.url;
    }

    const allowedFields = [
      "title",
      "category",
      "isImportant",
      "description",
      "isCompleted",
      "privateNote",
      "customStats",
      "attachment",
      "targetDate",
    ];

    for (const key of Object.keys(updates)) {
      if (!allowedFields.includes(key)) continue;

      if (key === "customStats") {
        let parsedStats = updates[key];

        if (typeof parsedStats === "string") {
          try {
            parsedStats = JSON.parse(parsedStats);
          } catch (e) {
            console.error("Invalid JSON for customStats:", updates[key]);
            continue;
          }
        }

        if (Array.isArray(parsedStats)) {
          task.customStats = parsedStats;
          task.markModified("customStats");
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

  if (filters.isCompleted && filters.isCompleted !== "All") {
    query.isCompleted = filters.isCompleted;
  }

  if (filters.isImportant && filters.isImportant !== "All") {
    query.isImportant = filters.isImportant === "true";
  }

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
