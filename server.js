// DiffRecall API, version 1. Everything lives in memory for now.
import express from "express";

const app = express();

// Reads a JSON body for every request and puts it on req.body.
// This replaces the readJsonBody() helper from lesson 24.
app.use(express.json());

// Our "database" until version 2. A restart wipes it.
const questions = [];

// Today's date on this computer, like "2026-12-23".
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// Example route: GET /health  ->  is the server alive?
app.get("/health", (req, res) => {
  return res.status(200).json({ status: "ok" });
});

// POST /questions  ->  save a new question
app.post("/questions", (req, res) => {
  // ---------------- YOUR TURN ----------------
  // The client sends: { "question": "...", "answer": "..." }
  //
  // 1. Get the body:  const body = req.body;
  const body = req.body;
  //    If the client sent no body at all, this is undefined.
  if (body === undefined) {
    return res.status(400).json({ error: "Question and answer are required" });
  }

  
  // 2. Gate: question and answer must both be strings that aren't empty.
  //    If not, reply 400 with { error: "Question and answer are required" }.
  if (
    typeof body.question !== "string" ||
    typeof body.answer !== "string" ||
    body.question.trim() === '' ||
    body.answer.trim() === ''
  ) {
    return res.status(400).json({ error: "Question and answer are required" });
  }
  // 3. Make the new question: id, question, answer, nextDue.
  //    A new question is due today, so nextDue is today().
  let questionId = Math.floor(Math.random() * 1000000);
  const newQuestion = body.question;
  const newAnswer = body.answer;
  const newNextDue = today();
  // 4. Add it to `questions`, then reply with the "created" code
  //    and the new question.
  const newItem = {
    id: questionId,
    question: newQuestion,
    answer: newAnswer,
    nextDue: newNextDue,
  };
  questions.push(newItem);
  // now reply with newItem

  return res.status(201).json(newItem);
  //
  // Delete the line below once your code is in.
  // -------------------------------------------
});

app.listen(3000, () => {
  console.log("DiffRecall is listening on http://localhost:3000");
});
