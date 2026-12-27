import { Router } from "express";
import { generateQuizController } from "../controllers/quiz.controller.js";

const router = Router();

router.post("/generate", generateQuizController);

export default router;
