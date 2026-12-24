// Starts the app: sets up Express, connects the routes, listens on a port.
import express from "express";
import questionsRoutes from "./routes/questions.routes.js";

const app = express();


app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", process.env.FRONTEND_URL);
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
  next();
});

app.use(express.json());
app.get("/health", (req, res) => {
  return res.status(200).json({ status: "ok" });
});

// Every address that starts with /questions is handled in this file.
app.use("/questions", questionsRoutes);

app.listen(3000, () => {
  console.log("DiffRecall is listening on http://localhost:3000");
});
