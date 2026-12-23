// Which request goes to which controller function.
// server.js already matched "/questions", so "/" here means "/questions".
import { Router } from "express";
import { createQuestion } from "../controllers/questions.controller.js";

const router = Router();

router.post("/", createQuestion);

export default router;
