"use client";

import { useSyncExternalStore } from "react";
import {
  FiActivity,
  FiBookOpen,
  FiClock,
  FiMessageCircle,
  FiRefreshCw,
  FiTrash2,
  FiVolume2,
} from "react-icons/fi";

const HISTORY_KEY = "bhashabuddy-history";

function subscribeHistory(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("bhashabuddy-history-updated", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("bhashabuddy-history-updated", callback);
  };
}

function getHistorySnapshot() {
  try {
    return localStorage.getItem(HISTORY_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerHistorySnapshot() {
  return "[]";
}

function parseHistory(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function HistoryPage() {
  const historyData = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );

  const history = parseHistory(historyData);

  function clearHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all learning history?",
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem(HISTORY_KEY);
      window.dispatchEvent(new Event("bhashabuddy-history-updated"));
    } catch {
      window.alert("Unable to clear learning history.");
    }
  }

  function refreshHistory() {
    window.dispatchEvent(new Event("bhashabuddy-history-updated"));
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
    switch (item.type) {
      case "voice-conversation":
        return "AI Voice Conversation";
      case "quiz":
        return "English Grammar Quiz";
      case "voice-evaluation":
        return "Voice Lab Evaluation";
      default:
        return item.title || item.transcript || "Learning activity";
    }
  }

  function getDescription(item) {
    switch (item.type) {
      case "voice-conversation":
        return [
          item.transcript
            ? `You said: ${item.transcript}`
            : "Voice conversation completed.",
          item.tutorReply ? `Tutor: ${item.tutorReply}` : "",
        ]
          .filter(Boolean)
          .join(" ");

      case "quiz":
        return `Quiz completed. Score: ${item.score ?? 0}/${item.total ?? 0}`;

      case "voice-evaluation":
        return `Text: ${item.text || "Not available"} | Language: ${
          item.languageCode || "Unknown"
        } | Naturalness rating: ${item.rating ?? "Not rated"}/5`;

      default:
        return item.description || "Learning activity recorded.";
    }
  }

  function getIcon(type) {
    switch (type) {
      case "voice-conversation":
        return <FiMessageCircle />;
      case "quiz":
        return <FiBookOpen />;
      case "voice-evaluation":
        return <FiVolume2 />;
      default:
        return <FiClock />;
    }
  }

  const conversations = history.filter(
    (item) => item.type === "voice-conversation",
  ).length;

  const quizzes = history.filter((item) => item.type === "quiz").length;

  const evaluations = history.filter(
    (item) => item.type === "voice-evaluation",
  ).length;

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
            <h2>{conversations}</h2>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">
            <FiBookOpen />
          </div>
          <div>
            <span>Quizzes Completed</span>
            <h2>{quizzes}</h2>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">
            <FiVolume2 />
          </div>
          <div>
            <span>Voice Evaluations</span>
            <h2>{evaluations}</h2>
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
