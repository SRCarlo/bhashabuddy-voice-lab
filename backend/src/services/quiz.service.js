import { env } from "../config/env.js";
import { sarvamRequest } from "./sarvam-client.js";

const ALLOWED_TOPICS = [
  "Mixed",
  "Grammar",
  "Vocabulary",
  "Tenses",
  "Prepositions",
  "Sentence Correction",
  "Daily Conversation",
];

const ALLOWED_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const ALLOWED_COUNTS = [5, 10, 15];

const QUESTIONS_PER_BATCH = 5;
const MAX_OUTPUT_TOKENS = 2500;
const MAX_BATCH_ATTEMPTS = 3;

const SYSTEM_PROMPT = `
You are an expert English teacher and quiz creator.

Create accurate multiple-choice English learning questions.

STRICT RULES:
1. Every question must have exactly four options.
2. Exactly one option must be correct.
3. The answer must be a ZERO-BASED integer from 0 to 3.
4. Option 1 has index 0.
5. Option 2 has index 1.
6. Option 3 has index 2.
7. Option 4 has index 3.
8. Every explanation must explain the correct answer.
9. Questions must be grammatically and factually correct.
10. Do not create ambiguous or duplicate questions.
11. Return valid JSON only. No Markdown.

IMPORTANT ENGLISH RULES:
- Simple past of go = went.
- Past participle of go = gone.
- Simple past of eat = ate.
- Past participle of eat = eaten.
- Simple past of see = saw.
- Past participle of see = seen.
- Do not confuse past tense with past participle.

Required JSON format:

{
  "questions": [
    {
      "question": "What is the simple past tense of go?",
      "options": ["goed", "went", "gone", "goes"],
      "answer": 1,
      "explanation": "Went is the simple past tense of go."
    }
  ]
}

The answer field MUST be an integer from 0 to 3.
`;

function createError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function extractVisibleText(content) {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        return typeof item?.text === "string" ? item.text : "";
      })
      .join("\n")
      .trim();
  }

  return "";
}

function parseQuizResponse(content) {
  if (!content) {
    throw createError("Sarvam returned an empty quiz response.", 502);
  }

  let cleaned = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw createError("Sarvam returned invalid quiz JSON.", 502);
    }

    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      throw createError("Unable to parse the generated quiz.", 502);
    }
  }
}

function normalizeAnswer(answer, options, fieldName = "answer") {
  // Some model responses return the answer as an object.
  if (answer && typeof answer === "object") {
    const nestedAnswer =
      answer.index ??
      answer.answer_index ??
      answer.value ??
      answer.text ??
      answer.option ??
      answer.label;

    if (nestedAnswer !== undefined) {
      return normalizeAnswer(nestedAnswer, options, fieldName);
    }

    return -1;
  }

  if (Number.isInteger(answer)) {
    // The documented format is zero-based.
    if (answer >= 0 && answer <= 3) {
      return answer;
    }

    // Handle a common one-based response when it explicitly
    // uses the fourth option's index.
    if (answer === 4) {
      return 3;
    }

    return -1;
  }

  if (typeof answer !== "string") {
    return -1;
  }

  const value = answer.trim();

  // Handle A, B, C, D and formats such as "B. Teacher".
  const letterMatch = value.match(/^([A-D])(?:[\s).:\-]|$)/i);

  if (letterMatch) {
    return letterMatch[1].toUpperCase().charCodeAt(0) - 65;
  }

  // Handle numeric strings.
  if (/^[0-3]$/.test(value)) {
    return Number(value);
  }

  if (value === "4") {
    return 3;
  }

  // Compare answer text against the actual options.
  const clean = (text) =>
    String(text)
      .toLowerCase()
      .replace(/^[a-d][\s).:\-]*/i, "")
      .replace(/[^a-z0-9]/g, "");

  const matchingIndex = options.findIndex(
    (option) => clean(option) === clean(value),
  );

  if (matchingIndex !== -1) {
    return matchingIndex;
  }

  // Handle an answer that includes extra explanatory text.
  const partialIndex = options.findIndex((option) => {
    const optionText = clean(option);
    const answerText = clean(value);

    return (
      optionText.length > 2 &&
      answerText.length > 2 &&
      (answerText.startsWith(optionText) || optionText.startsWith(answerText))
    );
  });

  if (partialIndex !== -1) {
    return partialIndex;
  }

  return -1;
}

function normalizeQuestion(item) {
  if (!item || typeof item !== "object") {
    throw createError("Sarvam generated an invalid question.", 502);
  }

  const question = String(item.question ?? item.question_text ?? "").trim();

  const options = Array.isArray(item.options)
    ? item.options.map((option) => {
        if (typeof option === "object" && option !== null) {
          return String(option.text ?? option.value ?? "").trim();
        }

        return String(option).trim();
      })
    : [];

  const answerFields = [
    ["answer", item.answer],
    ["correct_answer", item.correct_answer],
    ["correctAnswer", item.correctAnswer],
    ["answer_index", item.answer_index],
    ["correct_option", item.correct_option],
    ["correctOption", item.correctOption],
    ["answer_text", item.answer_text],
  ];

  let answer = -1;

  for (const [fieldName, value] of answerFields) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    answer = normalizeAnswer(value, options, fieldName);

    if (answer >= 0 && answer <= 3) {
      break;
    }
  }

  return {
    question,
    options,
    answer,
    explanation: String(item.explanation ?? item.reason ?? "").trim(),
  };
}

function validateQuestions(questions, expectedCount) {
  if (!Array.isArray(questions) || questions.length !== expectedCount) {
    throw createError(
      `Expected ${expectedCount} questions, but received ${
        Array.isArray(questions) ? questions.length : 0
      }.`,
      502,
    );
  }

  return questions.map((rawQuestion, index) => {
    const question = normalizeQuestion(rawQuestion);

    if (question.question.length < 5) {
      throw createError(
        `Question ${index + 1} has invalid question text.`,
        502,
      );
    }

    if (question.options.length !== 4) {
      throw createError(
        `Question ${index + 1} must have exactly four options.`,
        502,
      );
    }

    if (question.options.some((option) => !option)) {
      throw createError(`Question ${index + 1} contains an empty option.`, 502);
    }

    const uniqueOptions = new Set(
      question.options.map((option) => option.toLowerCase()),
    );

    if (uniqueOptions.size !== 4) {
      throw createError(
        `Question ${index + 1} contains duplicate options.`,
        502,
      );
    }

    if (
      !Number.isInteger(question.answer) ||
      question.answer < 0 ||
      question.answer > 3
    ) {
      throw createError(
        `Question ${index + 1} has an invalid answer index.`,
        502,
      );
    }

    if (!question.explanation) {
      throw createError(
        `Question ${index + 1} is missing an explanation.`,
        502,
      );
    }

    return question;
  });
}

function getQuestionTokens(question) {
  const ignoredWords = new Set([
    "what",
    "which",
    "where",
    "when",
    "who",
    "why",
    "how",
    "the",
    "a",
    "an",
    "is",
    "are",
    "was",
    "were",
    "do",
    "does",
    "did",
    "you",
    "your",
    "i",
    "we",
    "they",
    "he",
    "she",
    "it",
    "to",
    "of",
    "in",
    "on",
    "at",
    "for",
    "and",
    "or",
    "this",
    "that",
    "choose",
    "correct",
    "sentence",
    "word",
    "means",
    "same",
    "as",
    "following",
  ]);

  return new Set(
    question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 1 && !ignoredWords.has(word)),
  );
}

function areSimilarQuestions(first, second) {
  const firstText = first.toLowerCase().replace(/[^a-z0-9]/g, "");
  const secondText = second.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (firstText === secondText) return true;

  const firstTokens = getQuestionTokens(first);
  const secondTokens = getQuestionTokens(second);

  if (!firstTokens.size || !secondTokens.size) return false;

  const intersection = [...firstTokens].filter((word) =>
    secondTokens.has(word),
  ).length;

  const union = new Set([...firstTokens, ...secondTokens]).size;

  return union > 0 && intersection / union >= 0.5;
}

function findDuplicateQuestion(newQuestion, existingQuestions) {
  return existingQuestions.some((existing) =>
    areSimilarQuestions(newQuestion, existing.question),
  );
}

function buildUserPrompt({
  topic,
  difficulty,
  count,
  batchNumber,
  previousQuestions,
  rejectedQuestions,
}) {
  const previousList = previousQuestions.length
    ? previousQuestions
        .map((question, index) => `${index + 1}. ${question.question}`)
        .join("\n")
    : "None";

  const rejectedList = rejectedQuestions.length
    ? rejectedQuestions.map((question) => `- ${question}`).join("\n")
    : "None";

  return `
Generate exactly ${count} NEW English learning questions.

Topic: ${topic}
Difficulty: ${difficulty}
Batch: ${batchNumber}

Previously generated questions:
${previousList}

Rejected questions:
${rejectedList}

Do not repeat previous or rejected questions.
Test different concepts and avoid changing only one word in an old question.

For Mixed, cover different areas:
- Grammar
- Vocabulary
- Tenses
- Prepositions
- Sentence correction
- Daily conversation

Each question must have exactly four options.
The answer MUST be a zero-based integer from 0 to 3.
Double-check the answer index against the options array.
Include a clear explanation.

Return JSON only:

{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Explanation"
    }
  ]
}
`;
}

async function generateQuizBatch({
  topic,
  difficulty,
  count,
  batchNumber,
  previousQuestions,
  rejectedQuestions,
}) {
  const result = await sarvamRequest(
    "/v2/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: env.chatModel,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: buildUserPrompt({
              topic,
              difficulty,
              count,
              batchNumber,
              previousQuestions,
              rejectedQuestions,
            }),
          },
        ],
        temperature: 0.2,
        reasoning_effort: null,
        max_tokens: MAX_OUTPUT_TOKENS,
        response_format: {
          type: "json_object",
        },
      }),
    },
    90000,
  );

  const data = result?.data;
  const choice = data?.choices?.[0];

  if (!choice) {
    throw createError(
      `Sarvam returned no choices for batch ${batchNumber}.`,
      502,
    );
  }

  const requestId = data?.request_id ?? data?.requestId ?? null;

  console.log("Quiz generation:", {
    batchNumber,
    finishReason: choice.finish_reason,
    requestId,
  });

  const content = extractVisibleText(choice.message?.content);
  const parsed = parseQuizResponse(content);

  const questions = parsed?.questions ?? parsed?.data?.questions;

  return {
    questions: validateQuestions(questions, count),
    requestId,
  };
}

export async function generateQuiz({
  topic = "Mixed",
  difficulty = "Beginner",
  count = 10,
} = {}) {
  const normalizedTopic = String(topic).trim();
  const normalizedDifficulty = String(difficulty).trim();
  const normalizedCount = Number(count);

  if (!ALLOWED_TOPICS.includes(normalizedTopic)) {
    throw createError(
      `Invalid topic. Allowed topics: ${ALLOWED_TOPICS.join(", ")}`,
    );
  }

  if (!ALLOWED_DIFFICULTIES.includes(normalizedDifficulty)) {
    throw createError(
      `Invalid difficulty. Allowed difficulties: ${ALLOWED_DIFFICULTIES.join(", ")}`,
    );
  }

  if (!ALLOWED_COUNTS.includes(normalizedCount)) {
    throw createError("Question count must be 5, 10, or 15.");
  }

  const questions = [];
  const requestIds = [];

  const totalBatches = Math.ceil(normalizedCount / QUESTIONS_PER_BATCH);

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex += 1) {
    const batchNumber = batchIndex + 1;
    const remaining = normalizedCount - questions.length;
    const batchCount = Math.min(QUESTIONS_PER_BATCH, remaining);

    console.log(`Generating batch ${batchNumber}/${totalBatches}`);

    let acceptedBatch = null;
    let rejectedQuestions = [];
    let lastError = null;

    for (let attempt = 1; attempt <= MAX_BATCH_ATTEMPTS; attempt += 1) {
      console.log(
        `Batch ${batchNumber}, attempt ${attempt}/${MAX_BATCH_ATTEMPTS}`,
      );

      try {
        const result = await generateQuizBatch({
          topic: normalizedTopic,
          difficulty: normalizedDifficulty,
          count: batchCount,
          batchNumber,
          previousQuestions: questions,
          rejectedQuestions,
        });

        if (result.requestId) {
          requestIds.push(result.requestId);
        }

        const duplicates = result.questions.filter((candidate) =>
          findDuplicateQuestion(candidate.question, [
            ...questions,
            ...result.questions.filter((item) => item !== candidate),
          ]),
        );

        if (duplicates.length > 0) {
          rejectedQuestions = duplicates.map((item) => item.question);

          console.warn("Duplicate questions detected:", {
            batchNumber,
            attempt,
            duplicates: rejectedQuestions,
          });

          lastError = createError(
            `Duplicate questions found in batch ${batchNumber}.`,
            502,
          );

          continue;
        }

        acceptedBatch = result.questions;
        break;
      } catch (error) {
        lastError = error;

        console.warn("Quiz batch attempt failed:", {
          batchNumber,
          attempt,
          message: error.message,
        });
      }
    }

    if (!acceptedBatch) {
      throw (
        lastError ??
        createError(`Unable to generate batch ${batchNumber}.`, 502)
      );
    }

    questions.push(...acceptedBatch);
  }

  const finalQuestions = validateQuestions(questions, normalizedCount);

  return {
    questions: finalQuestions,
    topic: normalizedTopic,
    difficulty: normalizedDifficulty,
    count: normalizedCount,
    model: env.chatModel,
    requestId: requestIds[0] ?? null,
    requestIds,
  };
}
