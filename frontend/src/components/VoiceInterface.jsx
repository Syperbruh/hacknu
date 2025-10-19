import React, { useState, useEffect } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { api } from "../services/api";

export default function VoiceInterface({ onMessage }) {
  const [isListening, setIsListening] = useState(false);
  const { transcript, listening, resetTranscript } = useSpeechRecognition();
  const [audio, setAudio] = useState(null);

  useEffect(() => {
    if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
      alert("Ваш браузер не поддерживает голосовое распознавание 😢");
    }
  }, []);

  async function handleSendVoice() {
    if (!transcript) return;
    onMessage(transcript);
    resetTranscript();
  }

  async function speak(text) {
    try {
      const res = await api.post("/compute/speech", { text }, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      setAudio(audio);
      audio.play();
    } catch (err) {
      console.error("Ошибка при воспроизведении речи:", err);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3 mt-4">
      <button
        onClick={() => {
          if (isListening) {
            SpeechRecognition.stopListening();
            setIsListening(false);
          } else {
            SpeechRecognition.startListening({ continuous: false, language: "ru-RU" });
            setIsListening(true);
          }
        }}
        className={`rounded-full p-6 text-white ${
          isListening ? "bg-red-500 animate-pulse" : "bg-emerald-600"
        }`}
      >
        🎙️
      </button>

      <p className="text-gray-700 text-sm">
        {isListening ? "Слушаю..." : "Нажмите микрофон и говорите"}
      </p>

      {transcript && (
        <div className="bg-gray-100 p-3 rounded w-72 text-center text-sm">
          <strong>Вы сказали:</strong> {transcript}
          <button
            onClick={handleSendVoice}
            className="block mt-2 bg-emerald-600 text-white px-3 py-1 rounded mx-auto"
          >
            Отправить
          </button>
        </div>
      )}
    </div>
  );
}
