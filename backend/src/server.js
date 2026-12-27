import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import { env } from "./config/env.js";
import chatRoutes from "./routes/chat.routes.js";
import speechRoutes from "./routes/speech.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();
app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: env.clientUrl,
  }),
);

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    application: "BhashaBuddy Voice Lab",
    status: "running",
  });
});

app.use("/api/chat", chatRoutes);
app.use("/api/speech", speechRoutes);
app.use("/api/quiz", quizRoutes);

app.use(errorMiddleware);

app.listen(env.port, () => {
  console.log(`BhashaBuddy backend running at http://localhost:${env.port}`);
});
