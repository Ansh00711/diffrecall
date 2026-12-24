// What happens for each /questions request: check it, do the work, reply.
import { today, daysFromNow } from "../utils/date.js";
import { addQuestion, findDueQuestion, findQuestionById, updateNextDue } from "../data/questions.store.js";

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
    nextDue: daysFromNow(7), // a new question is due in 7 days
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



// POST /questions/:id/review  ->  save if you knew it, set the next date
export async function reviewQuestion(req, res) {
  const id = Number(req.params.id);
  const body = req.body;

  // 1. Bad id?  ->  400 (same check as getAnswer)
         if( id < 1 || !Number.isInteger(id) || id > 2147483647){
          res.status(400).json({ error: "Invalid question id" });
          return;
        }
  // 2. No body, or knewIt isn't true/false?  ->  400, "knewIt must be true or false"
  //    Hint: typeof true gives "boolean"
        if(!body || typeof body.knewIt !== "boolean"){
          res.status(400).json({ error: "knewIt must be true or false" });
          return;
        }

  // 3. Find the question. Not found?  ->  404
          const question = await findQuestionById(id)
          if(!question){
            res.status(404).json({ error: "Question not found" });
            return;
          }
  // 4. Work out the new date: 7 days if knewIt is true, otherwise 1 day
          const nextDueDate = body.knewIt === true ? daysFromNow(7) : daysFromNow(1) ;


  // 5. Save it with updateNextDue, then reply 200 with the id and the new nextDue
         await updateNextDue(question.id, nextDueDate)
         return res.status(200).json({ id, nextDue: nextDueDate})

}