import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import routes from "./src/routes/index.route.js"; 
import router from "./src/routes/resume10$.routes.js"
import bodyParser from 'body-parser';
import webhookRouter from './src/routes/webhook.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use('/webhook', webhookRouter);

app.use(express.json()); // for parsing application/json
app.use(express.urlencoded({ extended: true }))

app.use(bodyParser.json()); // for JSON bodies
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/resume10$', router);


app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`App is listening on port: ${PORT}`);
  connectDB();
})


