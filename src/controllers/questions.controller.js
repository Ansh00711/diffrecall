// What happens for each /questions request: check it, do the work, reply.
import { today } from "../utils/date.js";
import { addQuestion, findDueQuestion, findQuestionById } from "../data/questions.store.js";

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




// GET /questions/:id/answer  ->  show the saved answer
export async function getAnswer(req, res) {
  const id = Number(req.params.id);

  // 1. Not a whole number, or below 1?  ->  400, "Invalid question id"
        if( id < 1 || !Number.isInteger(id) || id > 2147483647){
          res.status(400).json({ error: "Invalid question id" });
          return;
        }

        // 2. Find the question with findQuestionById
        const question = await findQuestionById(id)
        // 3. Not found?  ->  404, "Question not found"
        if(!question){
          res.status(404).json({ error: "Question not found" });
          return;
        }
          
          // 4. Reply 200 with only the answer
          res.status(200).json({ answer: question.answer });
}