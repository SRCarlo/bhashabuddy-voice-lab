"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  FiActivity,
  FiArrowRight,
  FiArrowUpRight,
  FiBookOpen,
  FiClock,
  FiMic,
  FiTarget,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

const HISTORY_KEY = "bhashabuddy-history";

const features = [
  {
    number: "01",
    title: "AI Voice Tutor",
    description:
      "Have natural conversations with your AI tutor and receive spoken feedback to improve your English.",
    href: "/tutor",
    icon: FiMic,
    tag: "SPEAK & LEARN",
    color: "purple",
  },
  {
    number: "02",
    title: "English Practice",
    description:
      "Build vocabulary, strengthen grammar, and improve everyday communication through practice.",
    href: "/practice",
    icon: FiBookOpen,
    tag: "BUILD SKILLS",
    color: "cyan",
  },
  {
    number: "03",
    title: "Voice Lab",
    description:
      "Explore AI speech generation, test voice outputs, and evaluate your listening experience.",
    href: "/voice-lab",
    icon: FiActivity,
    tag: "EXPLORE AI VOICE",
    color: "pink",
  },
  {
    number: "04",
    title: "Learning History",
    description:
      "Revisit your saved conversations, practice sessions, and previous learning activities.",
    href: "/history",
    icon: FiClock,
    tag: "TRACK YOUR JOURNEY",
    color: "gold",
  },
];

const subscribeHistory = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener("bhashabuddy-history-updated", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("bhashabuddy-history-updated", callback);
  };
};

const getHistorySnapshot = () => {
  try {
    return localStorage.getItem(HISTORY_KEY) || "[]";
  } catch {
    return "[]";
  }
};

const getServerHistorySnapshot = () => "[]";

function parseHistory(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getStatistics(history) {
  const conversations = history.filter(
    (item) => item.type === "voice-conversation",
  ).length;

  const quizzes = history.filter((item) => item.type === "quiz");

  const evaluations = history.filter(
    (item) => item.type === "voice-evaluation",
  ).length;

  const totalQuizScore = quizzes.reduce(
    (sum, item) => sum + (Number(item.score) || 0),
    0,
  );

  const totalQuizQuestions = quizzes.reduce(
    (sum, item) => sum + (Number(item.total) || 0),
    0,
  );

  const quizAverage =
    totalQuizQuestions > 0
      ? Math.round((totalQuizScore / totalQuizQuestions) * 100)
      : 0;

  return {
    total: history.length,
    conversations,
    quizAverage,
    evaluations,
  };
}

export default function DashboardPage() {
  const historyData = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );

  const history = parseHistory(historyData);
  const stats = getStatistics(history);

  const highlights = [
    {
      icon: FiActivity,
      value: stats.total,
      label: "Total learning activities",
      color: "purple",
    },
    {
      icon: FiMic,
      value: stats.conversations,
      label: "Voice conversations",
      color: "cyan",
    },
    {
      icon: FiTrendingUp,
      value: `${stats.quizAverage}%`,
      label: "Average quiz score",
      color: "pink",
    },
    {
      icon: FiZap,
      value: stats.evaluations,
      label: "Voice evaluations",
      color: "gold",
    },
  ];

  return (
    <div className="dashboard">
      {/* Hero */}
      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <div className="dashboard-kicker">
            <span className="dashboard-kicker-dot" />
            YOUR PERSONAL AI LEARNING SPACE
          </div>

          <h1>
            Find your voice.
            <br />
            <span>Build your confidence.</span>
          </h1>

          <p className="dashboard-hero-description">
            Your journey to confident communication starts here. Practice spoken
            English, learn naturally, and explore the power of AI voice
            technology.
          </p>

          <div className="dashboard-actions">
            <Link href="/tutor" className="button-primary dashboard-primary">
              <FiMic size={18} />
              Start speaking
              <FiArrowRight size={17} />
            </Link>

            <Link href="/practice" className="dashboard-secondary-button">
              Explore practice
              <FiArrowUpRight size={17} />
            </Link>
          </div>

          <div className="dashboard-hero-note">
            <FiActivity size={15} />
            Learn at your pace. Improve every day.
          </div>
        </div>

        <div className="dashboard-visual" aria-hidden="true">
          <div className="dashboard-visual-glow" />
          <div className="dashboard-orbit dashboard-orbit-one" />
          <div className="dashboard-orbit dashboard-orbit-two" />

          <div className="dashboard-visual-core">
            <FiMic size={42} />
          </div>

          <div className="dashboard-floating-card dashboard-floating-top">
            <span className="dashboard-floating-icon">
              <FiActivity size={16} />
            </span>
            <span>
              <strong>Voice first</strong>
              <small>Speak naturally</small>
            </span>
          </div>

          <div className="dashboard-floating-card dashboard-floating-bottom">
            <span className="dashboard-floating-icon cyan">
              <FiBookOpen size={16} />
            </span>
            <span>
              <strong>Keep learning</strong>
              <small>One step at a time</small>
            </span>
          </div>
        </div>

        <div className="dashboard-hero-index">BHASHABUDDY / 2026</div>
      </section>

      {/* Learning tools */}
      <section className="dashboard-tools-section">
        <div className="dashboard-section-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h2 className="dashboard-section-title">
              Everything you need to grow.
            </h2>
            <p className="page-description">
              Choose a learning space and continue your journey.
            </p>
          </div>

          <span className="dashboard-tool-count">
            04 <span>LEARNING TOOLS</span>
          </span>
        </div>

        <div className="dashboard-feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link
                href={feature.href}
                key={feature.href}
                className={`dashboard-feature-card ${feature.color}`}
              >
                <div className="dashboard-feature-top">
                  <span className="dashboard-feature-number">
                    {feature.number}
                  </span>
                  <FiArrowUpRight
                    className="dashboard-feature-arrow"
                    size={19}
                  />
                </div>

                <div className="dashboard-feature-icon">
                  <Icon size={23} />
                </div>

                <span className="dashboard-feature-tag">{feature.tag}</span>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <div className="dashboard-feature-link">
                  Open workspace
                  <FiArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live learning statistics */}
      <section className="dashboard-highlights">
        <div className="dashboard-highlights-heading">
          <div>
            <p className="eyebrow">YOUR LEARNING PROGRESS</p>
            <h2>Your progress at a glance.</h2>
          </div>
          <span className="dashboard-highlights-caption">
            LIVE LEARNING STATISTICS
          </span>
        </div>

        <div className="dashboard-highlight-grid">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className={`dashboard-highlight-card ${item.color}`}
                key={item.label}
              >
                <div className="dashboard-highlight-icon">
                  <Icon size={21} />
                </div>

                <div>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
