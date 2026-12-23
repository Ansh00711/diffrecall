// The only file that touches the saved questions.
// Version 1 keeps them in memory, so a restart wipes them.
// Version 2 replaces the array with PostgreSQL, here and nowhere else.
const questions = [];

export function addQuestion(item) {
  questions.push(item);
}
