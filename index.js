import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import routes from "./src/routes/index.route.js"; 
import bodyParser from "body-parser";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`App is listening on port: ${PORT}`);
  connectDB();
})


