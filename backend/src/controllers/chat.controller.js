import { generateTutorReply } from "../services/chat.service.js";

export async function chatController(req, res, next) {
  try {
    const { message, history = [] } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1–3000 characters",
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "History must be an array",
      });
    }

    const result = await generateTutorReply(message.trim(), history);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
