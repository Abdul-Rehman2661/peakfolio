import Task from "../models/task.model.js";
import dayjs from "dayjs";

export const createTask = async (req, res) => {
  try {
    const {
      title,
      isImportant,
      description,
      isCompleted,
      privateNote,
      customStats
    } = req.body;

    let stats = [];

    if (typeof customStats === "string") {
      try {
        stats = JSON.parse(customStats); 
      } catch (err) {
        return res.status(400).json({ message: "Invalid customStats JSON format" });
      }
    } else if (Array.isArray(customStats)) {
      stats = customStats; 
    }

    const newTask = new Task({
      user: req.user.userId, 
      title,
      isImportant: isImportant === "true" || isImportant === true,
      description,
      isCompleted: isCompleted === "true" || isCompleted === true,
      privateNote,
      customStats: stats,
      attachment: req.file ? req.file.filename : null,
    });

    await newTask.save();

    res.status(201).json({
      message: "Task created",
      task: newTask,
    });

  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({
      message: "Failed to create task",
      error: error.message,
    });
  }
};

export const updateTask = async (req, res) => {
    try {
      const taskId = req.params.id;
  
      const task = await Task.findById(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });
      if (task.user.toString() !== req.user.userId)
        return res.status(403).json({ message: "Access denied: not your task" });
  
      const {
        title,
        isImportant,
        isCompleted,
        description,
        privateNote,
        customStats,
        attachment 
      } = req.body;
  
      if (title) task.title = title;
      if (isImportant !== undefined) task.isImportant = isImportant === "true" || isImportant === true;
      if (isCompleted !== undefined) task.isCompleted = isCompleted === "true" || isCompleted === true;
      if (description) task.description = description;
      if (privateNote) task.privateNote = privateNote;
  
      if (customStats) {
        if (typeof customStats === "string") {
          try {
            task.customStats = JSON.parse(customStats);
          } catch {
            return res.status(400).json({ message: "Invalid customStats format" });
          }
        } else if (Array.isArray(customStats)) {
          task.customStats = customStats;
        }
      }
  
      if (req.file) {
        task.attachment = req.file.filename;
      } else if (attachment) {
        task.attachment = attachment;
      }
  
      await task.save();
  
      res.status(200).json({
        message: "Task updated successfully",
        task,
      });
  
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({
        message: "Failed to update task",
        error: error.message,
      });
    }
  };



export const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Access denied: not your task" });
    }


    await task.deleteOne();

    res.status(200).json({ message: "Task deleted successfully" });

  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
};

export const getFilteredTasks = async (req, res) => {
  try {
    const { status = "all", important = "all", time = "all" } = req.query;
    const userId = req.user.userId;

    let filter = { user: userId };

    if (status === "completed") {
      filter.isCompleted = true;
    } else if (status === "pending") {
      filter.isCompleted = false;
    }

    if (important === "important") {
      filter.isImportant = true;
    }

    const now = dayjs();

    if (time === "recent") {
      filter.createdAt = { $gte: now.subtract(7, "day").toDate() };
    } else if (time === "thisMonth") {
      filter.createdAt = {
        $gte: now.startOf("month").toDate(),
        $lte: now.endOf("month").toDate(),
      };
    } else if (time === "thisYear") {
      filter.createdAt = {
        $gte: now.startOf("year").toDate(),
        $lte: now.endOf("year").toDate(),
      };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({ tasks });

  } catch (error) {
    console.error("Filter error:", error);
    res.status(500).json({ message: "Failed to filter tasks", error: error.message });
  }
};

