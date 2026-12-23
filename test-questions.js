// Run the server in one terminal, then in another: node test-questions.js
const URL = "http://localhost:3000/questions";
let passed = 0;
let total = 0;

async function send(body, isJson = true) {
  const options = { method: "POST" };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = isJson ? JSON.stringify(body) : body;
  }
  const res = await fetch(URL, options);
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, data };
}

function check(name, ok, got) {
  total++;
  if (ok) passed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  (got ${got})`}`);
}

const good = { question: "What does 1 === '1' give?", answer: "false, different types" };

try {
  const a = await send(good);
  check("good question gives 201", a.status === 201, a.status);
  check("reply has the question and answer",
    a.data?.question === good.question && a.data?.answer === good.answer, JSON.stringify(a.data));
  check("nextDue looks like 2026-12-23",
    /^\d{4}-\d{2}-\d{2}$/.test(a.data?.nextDue), a.data?.nextDue);
  const b = await send(good);
  check("second question gets a different id",
    a.data?.id !== undefined && b.data?.id !== undefined && a.data.id !== b.data.id,
    `${a.data?.id} and ${b.data?.id}`);

  const bad = [
    ["missing question gives 400", { answer: "x" }],
    ["missing answer gives 400", { question: "x" }],
    ["empty question gives 400", { question: "   ", answer: "x" }],
    ["number as question gives 400", { question: 5, answer: "x" }],
    ["no body at all gives 400", undefined],
    ["body null gives 400", null],
  ];
  for (const [name, body] of bad) {
    const r = await send(body);
    check(name, r.status === 400, r.status);
  }
  const broken = await send('{"question": ', false);
  check("broken JSON gives 400", broken.status === 400, broken.status);
  console.log(`\n${passed}/${total} passed`);
} catch (err) {
  console.log("Could not reach the server. Is `npm run dev` running?", err.message);
}
