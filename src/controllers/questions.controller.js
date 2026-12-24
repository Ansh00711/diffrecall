// What happens for each /questions request: check it, do the work, reply.
import { today } from "../utils/date.js";
import { addQuestion, findDueQuestion } from "../data/questions.store.js";

// POST /questions  ->  save a new question
export async function createQuestion(req, res) {
  const body = req.body;

  // Nothing was sent at all
  if (body === undefined) {
    return res.status(400).json({ error: "Question and answer are required" });
  }

  // Both must be text, and not empty
  if (
    typeof body.question !== "string" ||
    typeof body.answer !== "string" ||
    body.question.trim() === "" ||
    body.answer.trim() === ""
  ) {
    return res.status(400).json({ error: "Question and answer are required" });
  }

  const newItem = {
    question: body.question,
    answer: body.answer,
    nextDue: today(), // a new question is due today
  };
  const saved = await addQuestion(newItem);

  return res.status(201).json(saved);
}

// GET /questions/today  ->  the one question to answer today
export async function getTodayQuestion(req, res) {
  const question = await findDueQuestion(today());

  if (question === null) {
    return res.status(200).json({ message: "Nothing due today" });
  }

  return res.status(200).json({
    id: question.id,
    question: question.question,
  });
}
