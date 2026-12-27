"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiRefreshCw,
  FiTarget,
  FiXCircle,
} from "react-icons/fi";

const questions = [
  {
    question: "Choose the correct sentence.",
    options: [
      "She go to school every day.",
      "She goes to school every day.",
      "She going to school every day.",
      "She gone to school every day.",
    ],
    answer: 1,
    explanation: "Use goes with she, he and it in the simple present tense.",
  },
  {
    question: "What is the past tense of 'write'?",
    options: ["Writed", "Writing", "Wrote", "Written"],
    answer: 2,
    explanation: "Wrote is the simple past tense of write.",
  },
  {
    question: "Choose the correct word: I am interested ___ learning English.",
    options: ["on", "at", "in", "for"],
    answer: 2,
    explanation: "The correct phrase is interested in.",
  },
  {
    question: "Which word is closest in meaning to 'confident'?",
    options: ["Unsure", "Certain", "Afraid", "Confused"],
    answer: 1,
    explanation: "Confident means feeling sure about yourself or something.",
  },
  {
    question: "Choose the correct question.",
    options: [
      "Where you are going?",
      "Where are you going?",
      "Where going you are?",
      "Where is you going?",
    ],
    answer: 1,
    explanation: "Use are before the subject you in this question.",
  },
];

const vocabulary = [
  {
    word: "Confident",
    meaning: "Feeling sure about your abilities.",
    example: "I feel confident when I speak English.",
  },
  {
    word: "Improve",
    meaning: "To make something better.",
    example: "I practice daily to improve my speaking.",
  },
  {
    word: "Fluent",
    meaning: "Able to speak a language smoothly and easily.",
    example: "She wants to become fluent in English.",
  },
];

export default function PracticePage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[current];
  const answered = selected !== null;
  const correct = selected === question.answer;

  function nextQuestion() {
    const newScore = score + (correct ? 1 : 0);
    setScore(newScore);

    if (current === questions.length - 1) {
      setFinished(true);

      try {
        const history = JSON.parse(
          localStorage.getItem("bhashabuddy-history") || "[]",
        );

        history.unshift({
          id: Date.now(),
          type: "English quiz",
          score: newScore,
          total: questions.length,
          date: new Date().toISOString(),
        });

        localStorage.setItem(
          "bhashabuddy-history",
          JSON.stringify(history.slice(0, 50)),
        );
      } catch {
        // History storage is optional.
      }
    } else {
      setCurrent((value) => value + 1);
      setSelected(null);
    }
  }

  function restartQuiz() {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SKILL DEVELOPMENT</p>
          <h1 className="page-title">English Practice</h1>
          <p className="page-description">
            Build vocabulary and strengthen your English grammar.
          </p>
        </div>
        <FiBookOpen size={35} color="#a78bfa" />
      </div>

      <section className="grid-3">
        {vocabulary.map((item) => (
          <article className="card" key={item.word}>
            <div className="feature-icon">
              <FiBookOpen size={21} />
            </div>
            <h3>{item.word}</h3>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
              {item.meaning}
            </p>
            <p style={{ fontSize: 12, color: "#a78bfa", lineHeight: 1.7 }}>
              &quot;{item.example}&quot;
            </p>
          </article>
        ))}
      </section>

      <section className="card" style={{ marginTop: 25 }}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">KNOWLEDGE CHECK</p>
            <h2 style={{ marginBottom: 0 }}>English Grammar Quiz</h2>
          </div>
          <FiTarget size={30} color="#22d3ee" />
        </div>

        {!finished ? (
          <>
            <div style={{ marginBottom: 22 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#94a3b8",
                  fontSize: 12,
                }}
              >
                <span>
                  Question {current + 1} of {questions.length}
                </span>
                <span>
                  {Math.round(((current + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div
                style={{
                  height: 6,
                  background: "#26334d",
                  borderRadius: 10,
                  marginTop: 10,
                }}
              >
                <div
                  style={{
                    width: `${((current + 1) / questions.length) * 100}%`,
                    height: "100%",
                    background: "linear-gradient(90deg,#8b5cf6,#22d3ee)",
                    borderRadius: 10,
                  }}
                />
              </div>
            </div>

            <h3 style={{ marginBottom: 20 }}>{question.question}</h3>

            <div style={{ display: "grid", gap: 11 }}>
              {question.options.map((option, index) => {
                const isSelected = selected === index;
                const isCorrect = answered && index === question.answer;
                const isWrong = answered && isSelected && !correct;

                return (
                  <button
                    key={option}
                    onClick={() => !answered && setSelected(index)}
                    disabled={answered}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      width: "100%",
                      padding: 15,
                      textAlign: "left",
                      color: isCorrect
                        ? "#86efac"
                        : isWrong
                          ? "#fca5a5"
                          : "#dbe4f2",
                      border: `1px solid ${isCorrect ? "#166534" : isWrong ? "#7f1d1d" : isSelected ? "#8b5cf6" : "#26334d"}`,
                      borderRadius: 11,
                      background: isCorrect
                        ? "#102c24"
                        : isWrong
                          ? "#35151e"
                          : "#0b1324",
                    }}
                  >
                    <span style={{ flex: 1 }}>{option}</span>
                    {isCorrect && <FiCheckCircle />}
                    {isWrong && <FiXCircle />}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className={correct ? "alert-success" : "alert-error"}>
                {correct ? <FiCheckCircle /> : <FiXCircle />}
                <span>{question.explanation}</span>
              </div>
            )}

            <button
              className="button-primary"
              onClick={nextQuestion}
              disabled={!answered}
              style={{ marginTop: 22 }}
            >
              {current === questions.length - 1
                ? "Finish Quiz"
                : "Next Question"}
              <FiArrowRight />
            </button>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "30px 10px" }}>
            <FiAward size={52} color="#fbbf24" />
            <h2 style={{ fontSize: 28, marginTop: 15 }}>Quiz Completed</h2>
            <p className="muted">Your final score</p>
            <div className="stat-value">
              {score} / {questions.length}
            </div>
            <p className="muted">
              {score === questions.length
                ? "Excellent work! You answered every question correctly."
                : "Good effort. Keep practicing to improve your score."}
            </p>
            <button className="button-primary" onClick={restartQuiz}>
              <FiRefreshCw /> Try Again
            </button>
          </div>
        )}
      </section>

      <section className="card" style={{ marginTop: 20 }}>
        <h3>Continue speaking practice</h3>
        <p className="muted" style={{ fontSize: 13 }}>
          Practice your spoken English with your AI tutor.
        </p>
        <Link
          href="/tutor"
          className="button-primary"
          style={{ marginTop: 10 }}
        >
          <FiTarget /> Open AI Tutor <FiArrowRight />
        </Link>
      </section>
    </div>
  );
}
