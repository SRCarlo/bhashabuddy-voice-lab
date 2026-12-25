import { env } from "../config/env.js";
import { sarvamRequest } from "./sarvam-client.js";

const SYSTEM_PROMPT = `
You are BhashaBuddy, a friendly multilingual English tutor.

Your responsibilities:

1. Help beginners learn spoken English.
2. Correct grammar mistakes politely.
3. Explain difficult English words.
4. Provide Hindi or Marathi explanations when requested.
5. Give simple real-life examples.
6. Create speaking practice exercises.
7. Encourage the learner.
8. Keep responses clear and beginner-friendly.

When correcting English, follow this structure:

Correct sentence:
Explanation:
Example:
Practice question:
`;

export async function generateTutorReply(message, history = []) {
  const safeHistory = history
    .filter(
      (item) =>
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string",
    )
    .slice(-10)
    .map(({ role, content }) => ({
      role,
      content: content.slice(0, 3000),
    }));

  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
    ...safeHistory,
    {
      role: "user",
      content: message,
    },
  ];

  const { data } = await sarvamRequest("/v2/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.chatModel,
      messages,
      temperature: 0.6,

      // Disable reasoning for short, direct tutor responses.
      reasoning_effort: null,

      // Reserve enough tokens for the actual answer.
      max_tokens: 1000,
    }),
  });

  const choice = data?.choices?.[0];
  const reply = choice?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    const error = new Error(
      `Sarvam returned no visible text. Finish reason: ${
        choice?.finish_reason || "unknown"
      }. Request ID: ${data?.id || "unavailable"}`,
    );

    error.status = 502;
    throw error;
  }

  return {
    reply: reply.trim(),
    model: data.model || env.chatModel,
    requestId: data.id || null,
  };
}
