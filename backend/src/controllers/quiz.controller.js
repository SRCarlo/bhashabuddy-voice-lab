import { generateQuiz } from "../services/quiz.service.js";

export async function generateQuizController(req, res, next) {
  try {
    const {
      topic = "Mixed",
      difficulty = "Beginner",
      count = 10,
    } = req.body || {};

    const quiz = await generateQuiz({
      topic,
      difficulty,
      count,
    });

    res.status(200).json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    next(error);
  }
}
