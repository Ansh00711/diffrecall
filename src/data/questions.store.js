// The only file that touches the saved questions.
// Version 1 keeps them in memory, so a restart wipes them.
// Version 2 replaces the array with PostgreSQL, here and nowhere else.
const questions = [];

export function addQuestion(item) {
  questions.push(item);
}



export function findDueQuestion(date) {
  // Step 1: keep only the questions that are due
  const due = questions.filter((q) => q.nextDue <= date);

  // Step 2: oldest date first
  due.sort((a, b) => a.nextDue.localeCompare(b.nextDue));

  return due[0];
}