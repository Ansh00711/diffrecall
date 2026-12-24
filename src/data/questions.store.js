// The only file that touches the saved questions.
// Version 1 keeps them in memory, so a restart wipes them.
// Version 2 replaces the array with PostgreSQL, here and nowhere else.
import { prisma } from "./db.js";

export async function addQuestion(item) {
  return await prisma.question.create({data  :item});
}


export async function findDueQuestion(date) {


  return await prisma.question.findFirst({
    where: {nextDue : {lte : date}},
    orderBy: {nextDue : "asc"},
  });
}


export async function findQuestionById(id) {
  return await prisma.question.findUnique({ where: { id: id } });
}

export async function updateNextDue(id, nextDue) {
  return await prisma.question.update({
    where: { id: id },
    data: { nextDue: nextDue },
  });
}