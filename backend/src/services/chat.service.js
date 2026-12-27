import { env } from "../config/env.js";
import { sarvamRequest } from "./sarvam-client.js";

const SYSTEM_PROMPT = `
You are BhashaBuddy, a friendly and patient English-speaking tutor.

Your responsibilities:
1. Help users improve their spoken and written English.
2. Correct grammar mistakes politely.
3. Explain corrections using simple English.
4. Give practical examples.
5. Help users practice everyday conversations.
6. Explain vocabulary with meanings and example sentences.
7. Encourage beginners without making them feel uncomfortable.

Response guidelines:
- Use simple, natural, conversational English.
- Keep answers clear and beginner-friendly.
- For voice conversations, prefer short sentences.
- Avoid unnecessary technical explanations.
- When correcting a sentence, show:
  Correct sentence:
  Explanation:
  Example:
- If the user's message is unclear, politely ask them to repeat it.
`;

function extractVisibleText(content) {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        if (item?.type === "text") return item.text || "";
        return "";
      })
      .join("\n")
      .trim();
  }

  return "";
}

export async function generateTutorReply(message, history = []) {
  if (!message || typeof message !== "string" || !message.trim()) {
    const error = new Error("Please provide a valid message.");
    error.status = 400;
    throw error;
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (item) =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string" &&
            item.content.trim(),
        )
        .slice(-10)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, 3000),
        }))
    : [];

  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
    ...safeHistory,
    {
      role: "user",
      content: message.trim().slice(0, 3000),
    },
  ];

  // sarvamRequest returns { data, headers }.
  // Extract the actual API response from result.data.
  const result = await sarvamRequest("/v2/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.chatModel,
      messages,
      temperature: 0.6,
      reasoning_effort: null,
      max_tokens: 3000,
    }),
  });

  const data = result?.data;

  // Log response structure without exposing conversation content.
  console.log("Sarvam chat response received:", {
    isObject: typeof data === "object" && data !== null,
    hasChoices: Array.isArray(data?.choices),
    choiceCount: data?.choices?.length || 0,
    model: data?.model || "unavailable",
    requestId: data?.request_id || data?.id || "unavailable",
  });

  const choice = data?.choices?.[0];
  const reply = extractVisibleText(choice?.message?.content);

  const requestId = data?.request_id || data?.id || data?.requestId || null;

  if (!reply) {
    const finishReason = choice?.finish_reason || "unknown";

    const error = new Error(
      `Sarvam returned no visible text. Finish reason: ${finishReason}. Request ID: ${requestId || "unavailable"}`,
    );

    error.status = 502;
    error.requestId = requestId;
    error.finishReason = finishReason;

    throw error;
  }

  return {
    reply,
    model: data?.model || env.chatModel,
    requestId,
  };
}
