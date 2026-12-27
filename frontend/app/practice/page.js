"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiBookOpen,
  FiCheckCircle,
  FiRefreshCw,
  FiTarget,
  FiVolume2,
  FiLoader,
  FiAlertCircle,
  FiAward,
  FiArrowRight,
} from "react-icons/fi";

import { saveHistory } from "../lib/history";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const topics = [
  "Mixed",
  "Grammar",
  "Vocabulary",
  "Tenses",
  "Prepositions",
  "Sentence Correction",
  "Daily Conversation",
];

const difficulties = ["Beginner", "Intermediate", "Advanced"];
const questionCounts = [5, 10, 15];

const vocabulary = [
  {
    word: "Confident",
    meaning: "Feeling sure about yourself and your abilities.",
    example: "I feel confident when I speak English.",
  },
  {
    word: "Improve",
    meaning: "To become better at something.",
    example: "I practice daily to improve my English.",
  },
  {
    word: "Fluent",
    meaning: "Able to speak a language smoothly and easily.",
    example: "She wants to become fluent in English.",
  },
  {
    word: "Opportunity",
    meaning: "A chance to do something useful or successful.",
    example: "This interview is a great opportunity.",
  },
  {
    word: "Communicate",
    meaning: "To share information, thoughts, or feelings.",
    example: "English helps me communicate with people.",
  },
];

const challenges = [
  "Introduce yourself in English.",
  "Describe your daily routine.",
  "Talk about your favourite food.",
  "Describe your hometown.",
  "Explain why you are learning English.",
  "Talk about your career goals.",
];

export default function PracticePage() {
  const [topic, setTopic] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [questionCount, setQuestionCount] = useState(10);

  const [questions, setQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const [vocabularyIndex, setVocabularyIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [challengeIndex, setChallengeIndex] = useState(0);

  const question = questions[questionIndex];
  const word = vocabulary[vocabularyIndex];
  const challenge = challenges[challengeIndex];

  async function generateNewQuiz() {
    if (loading) return;

    setLoading(true);
    setError("");
    setHistoryError("");

    setQuestions([]);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setScore(0);
    setCompleted(false);

    try {
      const response = await fetch(`${API_URL}/api/quiz/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic,
          difficulty,
          count: questionCount,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            result.error ||
            "Unable to generate quiz. Please try again.",
        );
      }

      const generatedQuestions = result?.data?.questions;

      if (
        !Array.isArray(generatedQuestions) ||
        generatedQuestions.length !== questionCount
      ) {
        throw new Error(
          "The AI returned an incomplete quiz. Please generate another one.",
        );
      }

      const validQuestions = generatedQuestions.every(
        (item) =>
          typeof item.question === "string" &&
          item.question.trim() &&
          Array.isArray(item.options) &&
          item.options.length === 4 &&
          Number.isInteger(item.answer) &&
          item.answer >= 0 &&
          item.answer <= 3 &&
          typeof item.explanation === "string",
      );

      if (!validQuestions) {
        throw new Error(
          "Some quiz questions have an invalid format. Please try again.",
        );
      }

      setQuestions(generatedQuestions);
    } catch (err) {
      console.error("Quiz generation error:", err);

      setError(
        err.message || "Something went wrong while generating your quiz.",
      );
    } finally {
      setLoading(false);
    }
  }

  function checkAnswer() {
    if (selectedAnswer === null || answered || !question) return;

    const isCorrect = selectedAnswer === question.answer;

    if (isCorrect) {
      setScore((current) => current + 1);
    }

    setAnswered(true);
  }

  function nextQuestion() {
    if (!answered) return;

    setSelectedAnswer(null);
    setAnswered(false);
    setQuestionIndex((current) => current + 1);
  }

  function finishQuiz() {
    if (!answered || !question) return;

    // Include the final answer in the final score.
    const finalScore = score + (selectedAnswer === question.answer ? 1 : 0);

    setScore(finalScore);
    setCompleted(true);

    const saved = saveHistory({
      type: "quiz",
      score: finalScore,
      total: questions.length,
      topic,
      difficulty,
    });

    if (!saved) {
      setHistoryError(
        "Your quiz is complete, but the result could not be saved to Learning History.",
      );
    }
  }

  function handleNext() {
    if (!answered) return;

    if (questionIndex === questions.length - 1) {
      finishQuiz();
      return;
    }

    nextQuestion();
  }

  function nextWord() {
    setVocabularyIndex((current) => (current + 1) % vocabulary.length);
    setShowMeaning(false);
  }

  function nextChallenge() {
    setChallengeIndex((current) => (current + 1) % challenges.length);
  }

  const progress =
    questions.length > 0
      ? ((questionIndex + (answered ? 1 : 0)) / questions.length) * 100
      : 0;

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-5 py-8 text-slate-800 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm font-semibold text-violet-700">
          Back to Dashboard
        </Link>

        <header className="mt-8">
          <p className="text-sm font-medium text-violet-600">
            LEARN SOMETHING NEW TODAY
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            English Practice
          </h1>

          <p className="mt-3 text-slate-500">
            Improve your grammar, vocabulary, and spoken English with AI-powered
            practice.
          </p>
        </header>

        {/* Learning statistics */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <FiBookOpen className="text-xl text-violet-600" />
              <p className="text-sm text-slate-500">Quiz questions</p>
            </div>
            <p className="mt-3 text-3xl font-bold">
              {questions.length || questionCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <FiCheckCircle className="text-xl text-green-600" />
              <p className="text-sm text-slate-500">Correct answers</p>
            </div>
            <p className="mt-3 text-3xl font-bold text-green-600">{score}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <FiTarget className="text-xl text-blue-600" />
              <p className="text-sm text-slate-500">Vocabulary words</p>
            </div>
            <p className="mt-3 text-3xl font-bold">{vocabulary.length}</p>
          </div>
        </section>

        {/* AI Quiz */}
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-sm font-semibold text-violet-600">
                ACTIVITY 01
              </span>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                AI-Generated English Quiz
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Every new quiz is generated by BhashaBuddy AI.
              </p>
            </div>

            <span className="rounded-full bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700">
              Powered by Sarvam AI
            </span>
          </div>

          {/* Quiz configuration */}
          <div className="mt-7 grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="quiz-topic"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Topic
              </label>

              <select
                id="quiz-topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                {topics.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quiz-difficulty"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Difficulty
              </label>

              <select
                id="quiz-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                {difficulties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quiz-count"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Number of questions
              </label>

              <select
                id="quiz-count"
                value={questionCount}
                onChange={(event) =>
                  setQuestionCount(Number(event.target.value))
                }
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                {questionCounts.map((item) => (
                  <option key={item} value={item}>
                    {item} questions
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={generateNewQuiz}
            disabled={loading}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <FiLoader className="animate-spin" />
                Generating Quiz...
              </>
            ) : (
              <>
                <FiRefreshCw />
                {questions.length > 0 ? "Generate New Quiz" : "Generate Quiz"}
              </>
            )}
          </button>

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {loading && (
            <div className="mt-7 rounded-2xl bg-violet-50 p-7 text-center">
              <FiLoader className="mx-auto animate-spin text-3xl text-violet-600" />
              <p className="mt-4 font-semibold text-violet-900">
                Creating your personalized quiz...
              </p>
              <p className="mt-2 text-sm text-violet-700">
                BhashaBuddy AI is preparing your questions and explanations.
              </p>
            </div>
          )}

          {/* Quiz questions */}
          {!loading && questions.length > 0 && !completed && question && (
            <div className="mt-8 border-t border-slate-100 pt-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-violet-600">
                    {topic.toUpperCase()} · {difficulty.toUpperCase()}
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    Question {questionIndex + 1} of {questions.length}
                  </h3>
                </div>

                <span className="rounded-full bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700">
                  Score: {score}
                </span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <h4 className="mt-7 text-lg font-semibold leading-7 text-slate-800">
                {question.question}
              </h4>

              <div className="mt-5 grid gap-3">
                {question.options.map((option, index) => {
                  const correct = answered && index === question.answer;

                  const incorrect =
                    answered &&
                    selectedAnswer === index &&
                    index !== question.answer;

                  let optionClass =
                    "border-slate-200 hover:border-violet-300 hover:bg-violet-50";

                  if (correct) {
                    optionClass = "border-green-400 bg-green-50 text-green-800";
                  } else if (incorrect) {
                    optionClass = "border-red-300 bg-red-50 text-red-700";
                  } else if (selectedAnswer === index) {
                    optionClass =
                      "border-violet-500 bg-violet-50 text-violet-800";
                  }

                  return (
                    <button
                      key={`${questionIndex}-${index}`}
                      type="button"
                      disabled={answered}
                      onClick={() => setSelectedAnswer(index)}
                      className={`rounded-xl border p-4 text-left transition disabled:cursor-default ${optionClass}`}
                    >
                      <span className="mr-3 font-semibold">
                        {String.fromCharCode(65 + index)}.
                      </span>

                      {option}

                      {correct && (
                        <FiCheckCircle className="ml-2 inline text-green-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p
                    className={`font-semibold ${
                      selectedAnswer === question.answer
                        ? "text-green-700"
                        : "text-red-700"
                    }`}
                  >
                    {selectedAnswer === question.answer
                      ? "Correct! Well done."
                      : "Not quite. Keep learning!"}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {question.explanation}
                  </p>
                </div>
              )}

              <div className="mt-6">
                {!answered ? (
                  <button
                    type="button"
                    onClick={checkAnswer}
                    disabled={selectedAnswer === null}
                    className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
                  >
                    {questionIndex === questions.length - 1
                      ? "Finish Quiz"
                      : "Next Question"}
                    <FiArrowRight />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quiz result */}
          {!loading && completed && (
            <div className="mt-8 rounded-2xl border border-violet-100 bg-violet-50 p-7 text-center">
              <FiAward className="mx-auto text-5xl text-violet-600" />

              <h3 className="mt-4 text-2xl font-bold text-violet-950">
                Quiz Completed!
              </h3>

              <p className="mt-3 text-slate-700">
                You answered{" "}
                <strong>
                  {score} out of {questions.length}
                </strong>{" "}
                questions correctly.
              </p>

              <p className="mt-2 text-4xl font-bold text-violet-700">
                {Math.round((score / questions.length) * 100)}%
              </p>

              <p className="mt-3 text-sm text-violet-800">
                {score === questions.length
                  ? "Excellent work! You got every question correct."
                  : score >= questions.length / 2
                    ? "Good effort! Keep practicing to improve."
                    : "Keep learning. Every attempt makes you better."}
              </p>

              {historyError && (
                <p className="mt-4 text-sm text-red-700">{historyError}</p>
              )}

              {!historyError && (
                <p className="mt-4 text-sm text-green-700">
                  Your quiz result has been saved to Learning History.
                </p>
              )}

              <button
                type="button"
                onClick={generateNewQuiz}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700"
              >
                <FiRefreshCw />
                Generate Another Quiz
              </button>
            </div>
          )}
        </section>

        {/* Vocabulary Builder */}
        <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <span className="text-sm font-semibold text-blue-600">
            ACTIVITY 02
          </span>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Vocabulary Builder
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Learn useful English words and how to use them.
          </p>

          <div className="mt-6 rounded-2xl bg-blue-50 p-6">
            <p className="text-sm font-medium text-blue-600">
              WORD {vocabularyIndex + 1} OF {vocabulary.length}
            </p>

            <h3 className="mt-3 text-3xl font-bold text-blue-950">
              {word.word}
            </h3>

            {showMeaning ? (
              <div className="mt-5 space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-blue-600">
                    Meaning
                  </p>
                  <p className="mt-1 text-slate-700">{word.meaning}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-blue-600">
                    Example
                  </p>
                  <p className="mt-1 italic text-slate-700">
                    &quot;{word.example}&quot;
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-blue-800">
                Try to guess the meaning before revealing it.
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowMeaning((current) => !current)}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                {showMeaning ? "Hide Meaning" : "Show Meaning"}
              </button>

              <button
                type="button"
                onClick={nextWord}
                className="rounded-xl border border-blue-300 px-5 py-3 font-semibold text-blue-700 hover:bg-blue-100"
              >
                Next Word
              </button>
            </div>
          </div>
        </section>

        {/* Speaking Challenge */}
        <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <span className="text-sm font-semibold text-orange-600">
            ACTIVITY 03
          </span>

          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Speaking Challenge
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Speak for 30-60 seconds about the topic below.
          </p>

          <div className="mt-6 rounded-2xl bg-orange-50 p-6">
            <p className="text-sm font-medium text-orange-600">
              TODAY&apos;S TOPIC
            </p>

            <h3 className="mt-3 text-2xl font-bold text-orange-950">
              {challenge}
            </h3>

            <p className="mt-3 text-sm leading-6 text-orange-800">
              Tip: Speak slowly, use complete sentences, and do not worry about
              making mistakes.
            </p>

            <button
              type="button"
              onClick={nextChallenge}
              className="mt-5 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
            >
              Try Another Topic
            </button>
          </div>

          <Link
            href="/tutor"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-violet-700 hover:text-violet-900"
          >
            <FiVolume2 />
            Practice with AI Voice Tutor
          </Link>
        </section>

        <footer className="py-10 text-center text-xs text-slate-400">
          BhashaBuddy Voice Lab · Practice a little every day.
        </footer>
      </div>
    </main>
  );
}
