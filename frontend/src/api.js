// Every request the screens send to the backend. Nothing else calls fetch.
const API_URL = import.meta.env.VITE_API_URL;



async function send(path, options) {


 const res = await fetch(API_URL + path, options);
  const data = await res.json().catch(() => null); // not JSON? then null

  if (!res.ok || data === null) {
    throw new Error(data?.error ?? "The server isn't answering");
  }
  return data;
}

function postJson(path, body) {
  return send(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// GET /questions/today  ->  { id, question }, or null when nothing is due
export async function getToday() {
  const data = await send("/questions/today");
  return data.id === undefined ? null : data;
}

// GET /questions/:id/answer  ->  the saved answer, as text
export async function getAnswer(id) {
  const data = await send(`/questions/${id}/answer`);
  return data.answer;
}

// POST /questions/:id/review  ->  the next date, like "2026-12-31"
export async function reviewQuestion(id, knewIt) {
  const data = await postJson(`/questions/${id}/review`, { knewIt });
  return data.nextDue;
}

// POST /questions  ->  the saved question, with its nextDue
export function createQuestion(question, answer) {
  return postJson("/questions", { question, answer });
}
