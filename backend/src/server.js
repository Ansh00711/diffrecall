// Starts the app: sets up Express, connects the routes, listens on a port.
import express from "express";
import questionsRoutes from "./routes/questions.routes.js";

const app = express();

// Turns a JSON body into req.body. Broken JSON gets a 400 here.
app.use(express.json());

// GET /health  ->  is the server alive?
app.get("/health", (req, res) => {
  return res.status(200).json({ status: "ok" });
});

// Every address that starts with /questions is handled in this file.
app.use("/questions", questionsRoutes);

app.listen(3000, () => {
  console.log("DiffRecall is listening on http://localhost:3000");
});
