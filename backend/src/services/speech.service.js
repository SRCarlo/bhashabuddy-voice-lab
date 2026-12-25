import { env } from "../config/env.js";
import { sarvamRequest } from "./sarvam-client.js";

const SUPPORTED_LANGUAGES = [
  "unknown",
  "en-IN",
  "hi-IN",
  "mr-IN",
  "bn-IN",
  "gu-IN",
  "kn-IN",
  "ml-IN",
  "od-IN",
  "pa-IN",
  "ta-IN",
  "te-IN",
];

const SUPPORTED_MODES = [
  "transcribe",
  "translate",
  "verbatim",
  "translit",
  "codemix",
];

// Speech-to-Text
export async function transcribeAudio(file, options = {}) {
  if (!file || !file.buffer?.length) {
    const error = new Error("Audio file is required");
    error.status = 400;
    throw error;
  }

  const languageCode = options.languageCode || "unknown";
  const mode = options.mode || "transcribe";

  if (!SUPPORTED_LANGUAGES.includes(languageCode)) {
    const error = new Error("Unsupported language");
    error.status = 400;
    throw error;
  }

  if (!SUPPORTED_MODES.includes(mode)) {
    const error = new Error("Unsupported transcription mode");
    error.status = 400;
    throw error;
  }

  const form = new FormData();

  const audioBlob = new Blob([file.buffer], {
    type: file.mimetype,
  });

  form.append("file", audioBlob, file.originalname);
  form.append("model", "saaras:v4");
  form.append("mode", mode);

  if (languageCode !== "unknown") {
    form.append("language_code", languageCode);
  }

  const { data } = await sarvamRequest("/speech-to-text", {
    method: "POST",
    body: form,
    timeout: 60000,
  });

  return {
    transcript: data.transcript,
    languageCode: data.language_code,
    requestId: data.request_id,
  };
}

// Early-Access Text-to-Speech
export async function generateBetaSpeech(text, languageCode = "en-IN") {
  if (!env.ttsModel) {
    const error = new Error("Private TTS model is not configured");
    error.status = 503;
    throw error;
  }

  if (!env.ttsSpeaker) {
    const error = new Error("TTS speaker is not configured");
    error.status = 503;
    throw error;
  }

  if (
    typeof text !== "string" ||
    text.trim().length === 0 ||
    text.length > 500
  ) {
    const error = new Error("TTS text must contain 1–500 characters");
    error.status = 400;
    throw error;
  }

  if (
    !SUPPORTED_LANGUAGES.includes(languageCode) ||
    languageCode === "unknown"
  ) {
    const error = new Error("Unsupported TTS language");
    error.status = 400;
    throw error;
  }

  const body = {
    text: text.trim(),
    model: env.ttsModel,
    speaker: env.ttsSpeaker,
    language_code: languageCode,
  };

  const { data } = await sarvamRequest("/text-to-speech", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    timeout: 90000,
  });

  if (!data?.audios?.[0]) {
    throw new Error("No audio returned from Sarvam");
  }

  return {
    audio: data.audios[0],
    mimeType: "audio/wav",
    requestId: data.request_id,
    warnings: data.warnings || [],
  };
}
