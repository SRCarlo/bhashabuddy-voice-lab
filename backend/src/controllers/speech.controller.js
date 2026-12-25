import {
  transcribeAudio,
  generateBetaSpeech,
} from "../services/speech.service.js";

export async function transcribeController(req, res, next) {
  try {
    const result = await transcribeAudio(req.file, {
      languageCode: req.body.languageCode,
      mode: req.body.mode,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function speakController(req, res, next) {
  try {
    const { text, languageCode = "en-IN" } = req.body;

    const result = await generateBetaSpeech(text, languageCode);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
