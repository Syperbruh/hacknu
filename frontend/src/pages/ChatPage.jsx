import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAIAssistant from "../hooks/useAIAssistant";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { api } from "../services/api";
import { FaMicrophone, FaStop } from "react-icons/fa";
import "../styles/ChatPage.css";


export default function ChatPage() {
  const navigate = useNavigate();
  const { history, sendMessage, addGoalFromCalc, openProductAdvisor } = useAIAssistant();
  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isProcessingGoal, setIsProcessingGoal] = useState(false);
  const boxRef = useRef();

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [history]);

  useEffect(() => {
    if (listening) {
      setInput(transcript);
    }
  }, [transcript, listening]);

  async function onSend(text) {
    if (!text || !text.trim()) return;

    setIsSending(true);
    try {
      const { assistantText, meta } = await sendMessage(text);
      if (assistantText) speak(assistantText, detectMood(text));
    } catch (err) {
      console.error("sendMessage error", err);
      alert("Ошибка при отправке сообщения");
    } finally {
      setIsSending(false);
      setInput("");
      resetTranscript();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const textToSend = (input && input.trim()) || (transcript && transcript.trim());
    onSend(textToSend);
  }

  function detectMood(text) {
    const t = (text || "").toLowerCase();
    if (t.includes("плохо") || t.includes("стресс") || t.includes("тревог")) return "negative";
    if (t.includes("рад") || t.includes("спасибо") || t.includes("класс")) return "positive";
    return "neutral";
  }

  function speak(text, emotion = "neutral") {
    try {
      if (!text) return;
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ru-RU";
      utter.rate = emotion === "positive" ? 1.05 : emotion === "negative" ? 0.9 : 1;
      const voices = window.speechSynthesis?.getVoices?.() || [];
      const fallback = voices.find((v) => /Anna|Yuri|Google|Microsoft/i.test(v.name));
      if (fallback) utter.voice = fallback;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.error("TTS error:", e);
    }
  }

  function toggleListening() {
    if (!browserSupportsSpeechRecognition) {
      alert("Ваш браузер не поддерживает распознавание речи.");
      return;
    }

    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      SpeechRecognition.startListening({ continuous: true, language: "ru-RU" });
    }
  }

  async function handleAddGoalFromLoan(meta) {
    try {
      if (typeof addGoalFromCalc === "function") {
        setIsProcessingGoal(true);
        const result = await addGoalFromCalc(meta);
        setIsProcessingGoal(false);
        if (result?.ok) {
          alert("Цель успешно создана");
          navigate("/goals");
          return;
        }
      }
      await createGoalFromMeta(meta);
      alert("Цель успешно создана");
      navigate("/goals");
    } catch (e) {
      console.error("handleAddGoalFromLoan error:", e);
      setIsProcessingGoal(false);
      alert("Не удалось создать цель");
    }
  }

  function handleOpenProducts(meta) {
    if (typeof openProductAdvisor === "function") openProductAdvisor(meta);
    navigate("/products", { state: { context: meta } });
  }

  async function handleConfirmAddGoal(meta) {
    setIsProcessingGoal(true);
    try {
      const parsed = meta?.parsed || {};
      let title = parsed.title || meta?.rawText || "Новая цель";
      let amount = parsed.amount || null;

      if (!amount && meta?.rawText) {
        const match = (meta.rawText.match(/\d[\d\s]*/g) || [])[0];
        if (match) amount = Number(match.replace(/\s/g, ""));
      }

      if (!amount) {
        const ans = prompt("Укажите сумму цели (числом), например 100000:");
        if (!ans) {
          setIsProcessingGoal(false);
          return alert("Отмена — сумма не указана");
        }
        amount = Number(String(ans).replace(/\s/g, ""));
        if (!Number.isFinite(amount) || amount <= 0) {
          setIsProcessingGoal(false);
          return alert("Неверная сумма");
        }
      }

      const res = await api.post("/goals", {
        title: title.trim(),
        targetAmount: Math.round(amount),
        months: 12,
      });

      setIsProcessingGoal(false);
      if (res?.data?.id) {
        alert(`Цель "${res.data.title}" создана`);
        navigate("/goals");
      } else {
        alert("Цель создана");
        navigate("/goals");
      }
    } catch (e) {
      console.error("handleConfirmAddGoal error:", e?.response?.data || e.message || e);
      setIsProcessingGoal(false);
      alert("Ошибка при создании цели");
    }
  }

  async function createGoalFromMeta(meta) {
    const title = meta?.title || meta?.parsed?.title || `Цель ${new Date().toLocaleDateString()}`;
    const amount = meta?.parsed?.amount || meta?.amount || meta?.monthlyPayment || 0;
    const months = meta?.months || 12;
    if (!amount || amount <= 0) throw new Error("Bad amount");
    const res = await api.post("/goals", {
      title,
      targetAmount: Math.round(amount),
      months: Number(months),
    });
    return res.data;
  }

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      console.warn("Browser does not support speech recognition.");
    }
  }, [browserSupportsSpeechRecognition]);

  return (
    <div className="chat-container">
      <div className="messages-container" ref={boxRef}>
        {history
          .filter((m) => m.role !== "system")
          .map((m, i) => (
            <div
              key={i}
              className={`message ${m.role === "user" ? "user-message" : "assistant-message"}`}
            >
              <div className="message-content">{m.content}</div>

              {m.meta?.action === "loan_calc" && (
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => handleAddGoalFromLoan(m.meta)}
                    className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-60"
                    disabled={isProcessingGoal}
                  >
                    {isProcessingGoal ? "Создаю..." : "➕ Добавить в цели"}
                  </button>

                  <button
                    onClick={() => handleOpenProducts(m.meta)}
                    className="px-3 py-1 border rounded hover:bg-gray-50"
                  >
                    🏦 Подобрать продукт
                  </button>
                </div>
              )}

              {m.meta?.action === "add_goal" && (
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => handleConfirmAddGoal(m.meta)}
                    className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-60"
                    disabled={isProcessingGoal}
                  >
                    {isProcessingGoal ? "Создаю..." : "✅ Подтвердить цель"}
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>

      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Напишите или скажите..."
          className="chat-input"
          disabled={isSending || isProcessingGoal}
        />

        <button type="submit" className="button button-primary" disabled={isSending || isProcessingGoal}>
          {isSending ? "Отправка..." : "Отправить"}
        </button>

        <button
          type="button"
          onClick={toggleListening}
          className={`button button-icon ${listening ? "recording bg-red-500 text-white" : "bg-emerald-600 text-white"}`}
          title={listening ? "Остановить запись" : "Нажмите, чтобы говорить"}
          aria-pressed={listening}
        >
          {listening ? <FaStop /> : <FaMicrophone />}
        </button>
      </form>

      {listening && <div className="speech-status">Идет запись...</div>}
    </div>
  );
}
