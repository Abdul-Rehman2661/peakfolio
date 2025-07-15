import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from "../config/db.js";
import authRoutes from "./src/routes/auth.route.js";
import taskRoutes from "./src/routes/task.route.js";
import resumeRoutes from "./src/routes/resume.route.js";
import paymentRoute from "./src/routes/payment.route.js"
import categoryRoutes from "./src/routes/category.route.js";
import statisticsRoutes from "./src/routes/auth.route.js";
import planRoutes from "./src/routes/plan.route.js";

dotenv.config(); 

const app = express();

const PORT = process.env.PORT ;
app.use(express.json());

app.use("/api/auth", authRoutes)
app.use("/uploads", express.static("uploads")); 
app.use("/api", resumeRoutes);
app.use("/api", taskRoutes);
app.use("/api/payments", paymentRoute);
app.use("/api/categories", categoryRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/plan", planRoutes);



app.listen(PORT, () => {
  console.log(`App is listening on port: ${PORT}`);
  connectDB();
});

