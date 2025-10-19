import React, { useEffect, useRef, useState } from "react";
import axios from "axios";



function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const boxRef = useRef(null);

  useEffect(() => {
    if (!boxRef.current) return;
    const id = setTimeout(() => {
      boxRef.current.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
    }, 60);
    return () => clearTimeout(id);
  }, [messages]);

  function pushMessage(role, content) {
    const msg = { role, content, ts: new Date().toISOString() };
    setMessages((prev) => [...prev, msg]);
    return msg;
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text) return;
    setError("");
    pushMessage("user", text);
    setInput("");
    setIsSending(true);

    try {
      const payload = { messages: [...messages, { role: "user", content: text }] };
      const res = await axios.post("http://localhost:5000/api/chat", payload);
      const aiReply =
        res?.data?.choices?.[0]?.message?.content ||
        res?.data?.answer ||
        res?.data?.reply ||
        "Ответ не получен";
      pushMessage("assistant", aiReply);
    } catch (err) {
      console.error("sendMessage error:", err);
      setError("Ошибка соединения с сервером. Попробуйте ещё раз.");
      pushMessage("assistant", "Ошибка соединения с сервером.");
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isSending) sendMessage();
    }
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900">
      <header className="bg-white/90 backdrop-blur-sm border-b border-gray-100 px-4 sm:px-6 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold text-emerald-700">🌿 Zaman AI Assistant</span>
            <nav className="hidden sm:flex gap-2 ml-4">
              <a href="/" className="text-sm text-gray-600 hover:text-emerald-700 px-2 py-1 rounded">Чат</a>
              <a href="/products" className="text-sm text-gray-600 hover:text-emerald-700 px-2 py-1 rounded">Продукты</a>
              <a href="/goals" className="text-sm text-gray-600 hover:text-emerald-700 px-2 py-1 rounded">Цели</a>
              <a href="/accounts" className="text-sm text-gray-600 hover:text-emerald-700 px-2 py-1 rounded">Счёта</a>
            </nav>
          </div>

          <div className="text-sm text-gray-500">Онлайн</div>
        </div>
      </header>

      <main
        ref={boxRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 max-w-6xl mx-auto w-full"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-12">Начните диалог — напишите сообщение внизу.</div>
        )}

        <div className="flex flex-col gap-4">
          {messages.map((m, i) => {
            const isUser = m.role === "user";
            return (
              <div key={i} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`rounded-2xl p-3 max-w-[85%] break-words whitespace-pre-wrap ${
                    isUser ? "bg-emerald-600 text-white" : "bg-white border border-gray-100 text-gray-900"
                  }`}
                  role="article"
                  aria-label={isUser ? "Сообщение пользователя" : "Сообщение ассистента"}
                >
                  <div className="text-sm leading-relaxed">{m.content}</div>
                  <div className={`mt-2 text-[11px] ${isUser ? "text-emerald-100" : "text-gray-400"} text-right`}>
                    {formatTime(m.ts)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="p-4 border-t bg-white">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <label htmlFor="chat-input" className="sr-only">Сообщение</label>
          <textarea
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Напишите сообщение... (Enter — отправить, Shift+Enter — новая строка)"
            rows={1}
            className="flex-1 resize-none border rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-300 min-h-[44px] max-h-40"
            disabled={isSending}
          />
          <div className="flex items-center gap-2">
            <button
              onClick={sendMessage}
              disabled={isSending}
              aria-disabled={isSending}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-2xl transition disabled:opacity-60"
            >
              {isSending ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                    <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  Отправка...
                </>
              ) : (
                "➤ Отправить"
              )}
            </button>
          </div>
        </div>

        {error && <div className="max-w-6xl mx-auto mt-3 text-sm text-red-600">{error}</div>}
      </footer>
    </div>
  );
}

export default App;
