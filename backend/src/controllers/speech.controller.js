import {
  transcribeAudio,
  generateBetaSpeech,
} from "../services/speech.service.js";

import { generateTutorReply } from "../services/chat.service.js";

// Speech-to-Text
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

// Text-to-Speech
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

// Complete Voice-to-Voice Conversation
export async function voiceConversationController(req, res, next) {
  try {
    // 1. Convert uploaded audio into text
    const transcription = await transcribeAudio(req.file, {
      languageCode: req.body.languageCode || "en-IN",
      mode: "transcribe",
    });

    const transcript = transcription.transcript?.trim();

    if (!transcript) {
      const error = new Error("No speech detected in the audio");
      error.status = 422;
      throw error;
    }

    // 2. Generate an English tutor response
    const tutorResult = await generateTutorReply(transcript, []);

    // 3. Keep generated speech within the TTS 500-character limit
    const spokenReply = tutorResult.reply.slice(0, 500).trim();

    // 4. Generate spoken tutor response
    const speechResult = await generateBetaSpeech(spokenReply, "en-IN");

    // 5. Return the complete result
    res.json({
      success: true,
      data: {
        transcript,
        tutorReply: tutorResult.reply,
        spokenReply,
        audio: speechResult.audio,
        mimeType: speechResult.mimeType,
        requestIds: {
          transcription: transcription.requestId,
          chat: tutorResult.requestId,
          speech: speechResult.requestId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
