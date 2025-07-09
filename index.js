import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from "./src/config/db.js";
import authRoutes from "./src/routes/auth.route.js";
import taskRoutes from "./src/routes/task.route.js";
import resumeRoutes from "./src/routes/resume.routes.js";

dotenv.config(); 

const app = express();

const PORT = process.env.PORT ;
app.use(express.json());

app.use("/api/auth", authRoutes)
app.use("/uploads", express.static("uploads")); 
app.use("/api", resumeRoutes);
app.use("/api", taskRoutes);

app.listen(PORT, () => {
  console.log(`App is listening on port: ${PORT}`);
  connectDB();
});

