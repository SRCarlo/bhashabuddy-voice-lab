"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiPlay,
  FiRefreshCw,
  FiStar,
  FiVolume2,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function VoiceLabPage() {
  const [text, setText] = useState(
    "Hello! Welcome to BhashaBuddy. Let's practice speaking English together.",
  );
  const [languageCode, setLanguageCode] = useState("en-IN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [requestId, setRequestId] = useState("");
  const [rating, setRating] = useState(0);
  const [saved, setSaved] = useState(false);
  const audioRef = useRef(null);
  const audioUrlRef = useRef("");

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function clearAudio() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = "";
    }
    setAudioUrl("");
  }

  async function generateSpeech() {
    try {
      setLoading(true);
      setError("");
      setSaved(false);
      setRating(0);
      clearAudio();

      if (!text.trim()) {
        throw new Error("Please enter text to generate speech.");
      }

      if (text.length > 500) {
        throw new Error("Text must contain no more than 500 characters.");
      }

      const response = await fetch(`${API_URL}/api/speech/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          languageCode,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || result.error || "Speech generation failed.",
        );
      }

      const data = result.data;

      if (!data.audio) {
        throw new Error("The server did not return audio.");
      }

      const bytes = Uint8Array.from(atob(data.audio), (character) =>
        character.charCodeAt(0),
      );

      const blob = new Blob([bytes], {
        type: data.mimeType || "audio/wav",
      });

      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      setAudioUrl(url);
      setRequestId(data.requestId || "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function playAudio() {
    if (!audioRef.current) return;

    try {
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch {
      setError("Unable to play generated audio.");
    }
  }

  function saveEvaluation() {
    if (!rating) {
      setError("Please select a naturalness rating first.");
      return;
    }

    try {
      const history = JSON.parse(
        localStorage.getItem("bhashabuddy-history") || "[]",
      );

      history.unshift({
        id: Date.now(),
        type: "Voice evaluation",
        text,
        languageCode,
        rating,
        requestId,
        date: new Date().toISOString(),
      });

      localStorage.setItem(
        "bhashabuddy-history",
        JSON.stringify(history.slice(0, 50)),
      );

      setSaved(true);
      setError("");
    } catch {
      setError("Could not save the evaluation in browser storage.");
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SPEECH EXPERIMENTATION</p>
          <h1 className="page-title">Voice Lab</h1>
          <p className="page-description">
            Generate speech and evaluate how natural it sounds.
          </p>
        </div>
        <FiActivity size={35} color="#22d3ee" />
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Speech configuration</h2>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
            Enter a short sample and select a supported language.
          </p>

          <div style={{ marginTop: 22 }}>
            <label className="field-label" htmlFor="speech-text">
              Text sample
            </label>
            <textarea
              id="speech-text"
              className="field"
              maxLength={500}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Enter text for speech generation..."
            />
            <p className="muted" style={{ textAlign: "right", fontSize: 11 }}>
              {text.length}/500 characters
            </p>
          </div>

          <div style={{ marginTop: 18 }}>
            <label className="field-label" htmlFor="speech-language">
              Language
            </label>
            <select
              id="speech-language"
              className="field"
              value={languageCode}
              onChange={(event) => setLanguageCode(event.target.value)}
            >
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi</option>
              <option value="mr-IN">Marathi</option>
              <option value="bn-IN">Bengali</option>
              <option value="gu-IN">Gujarati</option>
              <option value="kn-IN">Kannada</option>
              <option value="ml-IN">Malayalam</option>
              <option value="od-IN">Odia</option>
              <option value="pa-IN">Punjabi</option>
              <option value="ta-IN">Tamil</option>
              <option value="te-IN">Telugu</option>
            </select>
          </div>

          <button
            className="button-primary"
            onClick={generateSpeech}
            disabled={loading}
            style={{ width: "100%", marginTop: 22 }}
          >
            {loading ? <FiLoader className="animate-spin" /> : <FiVolume2 />}
            {loading ? "Generating..." : "Generate Speech"}
          </button>

          {error && (
            <div className="alert-error">
              <FiAlertCircle size={18} /> {error}
            </div>
          )}

          {saved && (
            <div className="alert-success">
              <FiCheckCircle size={18} />
              Evaluation saved successfully.
            </div>
          )}
        </section>

        <section className="card">
          <h2>Generated audio</h2>
          <p className="muted" style={{ fontSize: 13 }}>
            Your generated speech will appear here.
          </p>

          <div
            style={{
              display: "grid",
              placeItems: "center",
              minHeight: 210,
              marginTop: 20,
              borderRadius: 15,
              background: "#0b1324",
              border: "1px solid #26334d",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div className="feature-icon" style={{ margin: "auto" }}>
                <FiVolume2 size={27} />
              </div>
              <p className="muted" style={{ fontSize: 12, marginTop: 15 }}>
                {audioUrl ? "Audio is ready" : "Waiting for generated audio"}
              </p>
            </div>
          </div>

          {audioUrl && (
            <>
              <button
                className="button-primary"
                onClick={playAudio}
                style={{ marginTop: 18 }}
              >
                <FiPlay /> Play generated audio
              </button>

              <audio
                ref={audioRef}
                src={audioUrl}
                controls
                style={{ width: "100%", marginTop: 15 }}
              />

              {requestId && (
                <p className="muted" style={{ fontSize: 11, marginTop: 15 }}>
                  Request ID: {requestId}
                </p>
              )}

              <div style={{ marginTop: 25 }}>
                <h3>Rate naturalness</h3>
                <p className="muted" style={{ fontSize: 12 }}>
                  How natural does this generated voice sound to you?
                </p>

                <div style={{ display: "flex", gap: 10, marginTop: 15 }}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} out of 5`}
                      style={{
                        color: value <= rating ? "#fbbf24" : "#64748b",
                        background: "transparent",
                        border: 0,
                      }}
                    >
                      <FiStar
                        size={27}
                        fill={value <= rating ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>

                <button
                  className="button-secondary"
                  onClick={saveEvaluation}
                  disabled={!rating || saved}
                  style={{ marginTop: 15 }}
                >
                  <FiCheckCircle /> Save evaluation
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      <section className="card" style={{ marginTop: 20 }}>
        <h3>
          <FiRefreshCw style={{ display: "inline" }} /> Test another sample
        </h3>
        <p className="muted" style={{ fontSize: 13 }}>
          Change the text or language to create another speech sample.
        </p>
      </section>
    </div>
  );
}
