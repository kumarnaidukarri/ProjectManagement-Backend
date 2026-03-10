import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

// my modules
import connectDB from "./configs/db.js";
import productRouter from "./routes/productRouter.js";

// Initilize express app
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
/* Middleware tells Express to automatically 'Parse Incoming JSON Request Bodies' and convert into 'Javascript Object'. then, stores it in req.body.
i.e, request body -> middleware convert 'JSON' into 'Javascript Object'. */

// Routes
app.get("/test", (req, res) => {
  console.log("API test hitted");
  res.send({ success: true, message: "health check successful" });
});

app.use("/products", productRouter);

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} ...`);
  });
});
