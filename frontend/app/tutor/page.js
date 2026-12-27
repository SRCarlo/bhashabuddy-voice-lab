"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiHeadphones,
  FiLoader,
  FiMic,
  FiMessageCircle,
  FiRadio,
  FiStopCircle,
  FiVolume2,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function TutorPage() {
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState("Ready to practice");

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const audioUrlRef = useRef("");

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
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

  async function startRecording() {
    try {
      setError("");
      setTranscript("");
      setReply("");
      clearAudio();

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access requires localhost or HTTPS.");
      }

      if (typeof MediaRecorder === "undefined") {
        throw new Error("Audio recording is not supported by this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        if (!blob.size) {
          setError("No audio was recorded. Please try again.");
          setStatus("Ready to practice");
          setLoading(false);
          return;
        }

        await sendAudio(blob);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setStatus("Listening... Speak now!");
    } catch (err) {
      setError(err.message || "Could not access your microphone.");
      setStatus("Ready to practice");
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      setRecording(false);
      setLoading(true);
      setStatus("Processing your voice...");
    }
  }

  async function sendAudio(blob) {
    try {
      setLoading(true);
      setError("");
      setStatus("Transcribing and generating your tutor response...");

      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");
      formData.append("languageCode", "en-IN");

      const response = await fetch(`${API_URL}/api/speech/conversation`, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || result.error || "Voice conversation failed.",
        );
      }

      const data = result.data;
      setTranscript(data.transcript || "");
      setReply(data.tutorReply || "");

      if (data.audio) {
        const bytes = Uint8Array.from(atob(data.audio), (character) =>
          character.charCodeAt(0),
        );

        const audioBlob = new Blob([bytes], {
          type: data.mimeType || "audio/wav",
        });

        const url = URL.createObjectURL(audioBlob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        setStatus("Your tutor response is ready!");

        try {
          const saved = JSON.parse(
            localStorage.getItem("bhashabuddy-history") || "[]",
          );

          saved.unshift({
            id: Date.now(),
            type: "Voice conversation",
            transcript: data.transcript || "",
            reply: data.tutorReply || "",
            date: new Date().toISOString(),
          });

          localStorage.setItem(
            "bhashabuddy-history",
            JSON.stringify(saved.slice(0, 50)),
          );
        } catch {
          // History storage is optional.
        }
      } else {
        setStatus("Response received, but audio is unavailable.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setStatus("Could not complete the conversation.");
    } finally {
      setLoading(false);
    }
  }

  async function playAudio() {
    if (!audioUrl || !audioRef.current) return;

    try {
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch {
      setError("Unable to play the audio. Please try again.");
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SPEAKING WORKSPACE</p>
          <h1 className="page-title">AI Voice Tutor</h1>
          <p className="page-description">
            Speak in English. Your AI tutor will listen and respond.
          </p>
        </div>
        <FiHeadphones size={35} color="#a78bfa" />
      </div>

      <section className="card" style={{ maxWidth: 850, margin: "auto" }}>
        <div style={{ textAlign: "center", padding: "25px 10px" }}>
          <div
            style={{
              width: 130,
              height: 130,
              borderRadius: "50%",
              margin: "auto",
              display: "grid",
              placeItems: "center",
              background: recording ? "#421b30" : "#29204b",
              color: recording ? "#fb7185" : "#c4b5fd",
              border: "1px solid #59478f",
            }}
          >
            {recording ? <FiRadio size={55} /> : <FiMic size={55} />}
          </div>

          <h2 style={{ marginTop: 25 }}>
            {recording
              ? "Listening to you..."
              : loading
                ? "Processing your voice..."
                : "Ready to speak?"}
          </h2>

          <p className="muted">{status}</p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              marginTop: 25,
            }}
          >
            {!recording ? (
              <button
                className="button-primary"
                onClick={startRecording}
                disabled={loading}
              >
                <FiMic size={19} /> Start Recording
              </button>
            ) : (
              <button className="button-danger" onClick={stopRecording}>
                <FiStopCircle size={19} /> Stop & Send
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="alert-info">
            <FiLoader className="animate-spin" size={19} />
            Processing your voice. Please wait.
          </div>
        )}

        {error && (
          <div className="alert-error">
            <FiAlertCircle size={19} /> {error}
          </div>
        )}
      </section>

      {transcript && (
        <section className="card" style={{ marginTop: 22 }}>
          <h2>
            <FiMessageCircle style={{ display: "inline" }} /> Your speech
          </h2>
          <p className="muted" style={{ lineHeight: 1.9 }}>
            {transcript}
          </p>
        </section>
      )}

      {reply && (
        <section className="card" style={{ marginTop: 18 }}>
          <h2>
            <FiHeadphones style={{ display: "inline" }} /> AI Tutor Response
          </h2>
          <p style={{ lineHeight: 1.9, whiteSpace: "pre-wrap" }}>{reply}</p>

          {audioUrl && (
            <div style={{ marginTop: 20 }}>
              <button className="button-primary" onClick={playAudio}>
                <FiVolume2 size={19} /> Play Tutor Response
              </button>
              <audio
                ref={audioRef}
                src={audioUrl}
                controls
                style={{ display: "block", width: "100%", marginTop: 15 }}
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
