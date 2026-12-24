// Which request goes to which controller function.
// server.js already matched "/questions", so "/" here means "/questions".
import { Router } from "express";
import { createQuestion, getTodayQuestion, getAnswer, reviewQuestion } from "../controllers/questions.controller.js";

const router = Router();

router.post("/", createQuestion);

router.get("/today", getTodayQuestion)
router.get("/:id/answer", getAnswer);
router.post("/:id/review", reviewQuestion);

export default router;
