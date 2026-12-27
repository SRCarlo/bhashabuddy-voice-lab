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

const MAX_OUTPUT_TOKENS = 5000;
const MAX_ATTEMPTS = 3;

const SYSTEM_PROMPT = `
You are an expert English teacher and quiz creator.

Create accurate, educational multiple-choice English questions.

STRICT RULES:
1. Generate exactly the number of questions requested.
2. Every question must have exactly four options.
3. Exactly one option must be correct.
4. The answer must be a ZERO-BASED integer from 0 to 3.
5. Option 1 has index 0.
6. Option 2 has index 1.
7. Option 3 has index 2.
8. Option 4 has index 3.
9. Every explanation must explain why the correct answer is correct.
10. Every question must test a distinct concept.
11. Never repeat a question or create a minor variation of another question.
12. Questions must be grammatically and factually correct.
13. Avoid ambiguous questions.
14. Return valid JSON only. No Markdown.

IMPORTANT ENGLISH RULES:
- Simple past of go = went.
- Past participle of go = gone.
- Simple past of eat = ate.
- Past participle of eat = eaten.
- Simple past of see = saw.
- Past participle of see = seen.
- Do not confuse past tense with past participle.
- Check every answer carefully before returning the result.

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

  const cleaned = content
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

function normalizeAnswer(answer, options) {
  if (answer && typeof answer === "object") {
    const nestedAnswer =
      answer.index ??
      answer.answer_index ??
      answer.value ??
      answer.text ??
      answer.option ??
      answer.label;

    if (nestedAnswer !== undefined) {
      return normalizeAnswer(nestedAnswer, options);
    }

    return -1;
  }

  if (Number.isInteger(answer)) {
    return answer >= 0 && answer <= 3 ? answer : -1;
  }

  if (typeof answer !== "string") {
    return -1;
  }

  const value = answer.trim();

  const letterMatch = value.match(/^([A-D])(?:[\s).:\-]|$)/i);

  if (letterMatch) {
    return letterMatch[1].toUpperCase().charCodeAt(0) - 65;
  }

  if (/^[0-3]$/.test(value)) {
    return Number(value);
  }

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

  const partialIndex = options.findIndex((option) => {
    const optionText = clean(option);
    const answerText = clean(value);

    return (
      optionText.length > 2 &&
      answerText.length > 2 &&
      (answerText.startsWith(optionText) || optionText.startsWith(answerText))
    );
  });

  return partialIndex;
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
    item.answer,
    item.correct_answer,
    item.correctAnswer,
    item.answer_index,
    item.correct_option,
    item.correctOption,
    item.answer_text,
  ];

  let answer = -1;

  for (const value of answerFields) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    answer = normalizeAnswer(value, options);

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

function normalizeQuestionText(question) {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
    "following",
  ]);

  return new Set(
    normalizeQuestionText(question)
      .split(" ")
      .filter((word) => word.length > 1 && !ignoredWords.has(word)),
  );
}

function areSimilarQuestions(first, second) {
  const firstText = normalizeQuestionText(first);
  const secondText = normalizeQuestionText(second);

  if (firstText === secondText) {
    return true;
  }

  const firstTokens = getQuestionTokens(first);
  const secondTokens = getQuestionTokens(second);

  // Avoid unreliable similarity checks on very short questions.
  if (firstTokens.size < 4 || secondTokens.size < 4) {
    return false;
  }

  const intersection = [...firstTokens].filter((word) =>
    secondTokens.has(word),
  ).length;

  const union = new Set([...firstTokens, ...secondTokens]).size;

  return union > 0 && intersection / union >= 0.8;
}

function findDuplicateQuestions(questions) {
  const duplicates = [];

  for (let i = 0; i < questions.length; i += 1) {
    for (let j = i + 1; j < questions.length; j += 1) {
      if (areSimilarQuestions(questions[i].question, questions[j].question)) {
        duplicates.push(questions[j].question);
      }
    }
  }

  return [...new Set(duplicates)];
}

function buildUserPrompt({ topic, difficulty, count, rejectedQuestions }) {
  const rejectedList = rejectedQuestions.length
    ? rejectedQuestions.map((question) => `- ${question}`).join("\n")
    : "None";

  return `
Generate exactly ${count} unique English learning multiple-choice questions.

Topic: ${topic}
Difficulty: ${difficulty}
Required question count: ${count}

${
  topic === "Mixed"
    ? `
For Mixed, distribute questions across different areas:
- Grammar
- Vocabulary
- Tenses
- Prepositions
- Sentence correction
- Daily conversation

Do not focus too heavily on one area.
`
    : ""
}

Questions rejected in previous attempts:
${rejectedList}

IMPORTANT:
- Do not repeat any rejected question.
- Do not create minor variations of rejected questions.
- Every question must test a different concept.
- Use different sentence structures and vocabulary.
- Do not repeatedly ask generic questions such as "Choose the correct sentence."
- Check the correct answer carefully.
- The answer must be a zero-based integer from 0 to 3.
- Include exactly four options and a clear explanation.
- Return exactly ${count} questions.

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
              rejectedQuestions,
            }),
          },
        ],
        temperature: 0.4,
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
    throw createError("Sarvam returned no quiz choices.", 502);
  }

  const requestId = data?.request_id ?? data?.requestId ?? null;

  console.log("Quiz generation:", {
    finishReason: choice.finish_reason,
    requestId,
  });

  if (choice.finish_reason === "length") {
    throw createError(
      "Sarvam's quiz response was truncated. Please retry.",
      502,
    );
  }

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

  const requestIds = [];
  let rejectedQuestions = [];
  let acceptedQuestions = null;
  let lastError = null;

  // Generate the complete quiz in one request.
  // This avoids repeated questions across separate batches.
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    console.log(`Generating complete quiz: attempt ${attempt}/${MAX_ATTEMPTS}`);

    try {
      const result = await generateQuizBatch({
        topic: normalizedTopic,
        difficulty: normalizedDifficulty,
        count: normalizedCount,
        rejectedQuestions,
      });

      if (result.requestId) {
        requestIds.push(result.requestId);
      }

      const duplicates = findDuplicateQuestions(result.questions);

      if (duplicates.length > 0) {
        rejectedQuestions = duplicates;

        console.warn("Duplicate questions detected:", {
          attempt,
          duplicates,
        });

        lastError = createError(
          "Duplicate questions detected. Regenerating the quiz.",
          502,
        );

        continue;
      }

      acceptedQuestions = result.questions;
      break;
    } catch (error) {
      lastError = error;

      console.warn("Quiz generation attempt failed:", {
        attempt,
        message: error.message,
      });
    }
  }

  if (!acceptedQuestions) {
    throw (
      lastError ??
      createError("Unable to generate the quiz. Please try again.", 502)
    );
  }

  const finalQuestions = validateQuestions(acceptedQuestions, normalizedCount);

  console.log("Quiz generated successfully:", {
    topic: normalizedTopic,
    difficulty: normalizedDifficulty,
    count: finalQuestions.length,
  });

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
