import { Router } from "express";
import multer from "multer";

import {
  transcribeController,
  speakController,
  voiceConversationController,
} from "../controllers/speech.controller.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const allowed = [
      "audio/webm",
      "audio/wav",
      "audio/mpeg",
      "audio/mp4",
      "audio/ogg",
      "audio/x-m4a",
      "audio/aac",
      "audio/flac",
    ];

    if (!allowed.includes(file.mimetype)) {
      return callback(new Error("Unsupported audio format"));
    }

    callback(null, true);
  },
});

router.post("/transcribe", upload.single("audio"), transcribeController);

router.post("/speak", speakController);

router.post(
  "/conversation",
  upload.single("audio"),
  voiceConversationController,
);

export default router;
