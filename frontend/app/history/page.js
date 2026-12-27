"use client";

import { useState } from "react";
import {
  FiActivity,
  FiBookOpen,
  FiClock,
  FiMessageCircle,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";

const HISTORY_KEY = "bhashabuddy-history";

function getInitialHistory() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const parsedHistory = savedHistory ? JSON.parse(savedHistory) : [];

    return Array.isArray(parsedHistory) ? parsedHistory : [];
  } catch {
    return [];
  }
}

export default function HistoryPage() {
  const [history, setHistory] = useState(getInitialHistory);

  function clearHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all learning history?",
    );

    if (!confirmed) return;

    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  }

  function refreshHistory() {
    setHistory(getInitialHistory());
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  }

  function getTitle(item) {
    return item.title || item.transcript || item.type || "Learning activity";
  }

  function getDescription(item) {
    if (item.type === "voice-conversation") {
      return item.tutorReply || "Voice conversation completed.";
    }

    if (item.type === "quiz") {
      return `Quiz completed. Score: ${item.score ?? 0}/${item.total ?? 0}`;
    }

    if (item.type === "voice-evaluation") {
      return `Voice evaluation completed. Naturalness rating: ${
        item.rating ?? "Not rated"
      }/5`;
    }

    return item.description || "Learning activity recorded.";
  }

  function getIcon(type) {
    switch (type) {
      case "voice-conversation":
        return <FiMessageCircle />;
      case "quiz":
        return <FiBookOpen />;
      case "voice-evaluation":
        return <FiActivity />;
      default:
        return <FiClock />;
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR PROGRESS</span>
          <h1>Learning History</h1>
          <p>
            Review your previous conversations, quizzes, and voice evaluations.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="button button-danger"
            onClick={clearHistory}
          >
            <FiTrash2 />
            Clear History
          </button>
        )}
      </div>

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon">
            <FiActivity />
          </div>
          <div>
            <span>Total Activities</span>
            <h2>{history.length}</h2>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">
            <FiMessageCircle />
          </div>
          <div>
            <span>Voice Conversations</span>
            <h2>
              {
                history.filter((item) => item.type === "voice-conversation")
                  .length
              }
            </h2>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">
            <FiBookOpen />
          </div>
          <div>
            <span>Quizzes Completed</span>
            <h2>{history.filter((item) => item.type === "quiz").length}</h2>
          </div>
        </article>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Recent Activities</h2>
            <p>Your learning activity timeline.</p>
          </div>

          <button
            type="button"
            className="button button-secondary"
            onClick={refreshHistory}
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FiClock />
            </div>
            <h3>No learning history yet</h3>
            <p>
              Start a voice conversation, complete a quiz, or test a voice in
              Voice Lab. Your activities will appear here.
            </p>
          </div>
        ) : (
          <div className="history-list">
            {history.map((item, index) => (
              <article
                className="history-card"
                key={item.id || `${item.type || "activity"}-${index}`}
              >
                <div className="history-icon">{getIcon(item.type)}</div>

                <div className="history-details">
                  <h3>{getTitle(item)}</h3>
                  <p>{getDescription(item)}</p>
                  <span className="history-date">
                    <FiClock />
                    {formatDate(item.createdAt || item.date)}
                  </span>
                </div>

                <span className="history-type">
                  {(item.type || "activity").replaceAll("-", " ")}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
