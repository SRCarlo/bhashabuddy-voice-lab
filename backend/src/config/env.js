import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),

  nodeEnv: process.env.NODE_ENV || "development",

  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",

  sarvamApiKey: process.env.SARVAM_API_KEY,

  chatModel: process.env.SARVAM_CHAT_MODEL || "sarvam-105b",

  ttsModel: process.env.SARVAM_TTS_MODEL,

  ttsSpeaker: process.env.SARVAM_TTS_SPEAKER,
};

if (!env.sarvamApiKey) {
  throw new Error("Missing SARVAM_API_KEY in backend/.env");
}
