import { useState } from "react";
import { api } from "../services/api";


export default function useAIAssistant() {
  const [history, setHistory] = useState([
    {
      role: "system",
      content:
        "Ты — доброжелательный банковский ассистент Zaman. Помогай по-финансовому и эмоционально, предлагай действия (Добавить в цели / Подобрать продукт).",
    },
  ]);

  function pushMessage(msg) {
    setHistory((h) => [...h, msg]);
  }


  async function sendMessage(text) {
    if (!text || !text.trim()) return { assistantText: "", meta: null };

    const userMsg = { role: "user", content: text };
    const newHistory = [...history, userMsg];
    setHistory(newHistory);

    try {
      const res = await api.post("/chat", { messages: newHistory });

      if (res.data && res.data.assistant) {
        let assistantText = "";
        if (typeof res.data.assistant === "string") {
          assistantText = res.data.assistant;
        } else if (typeof res.data.assistant === "object") {
          assistantText =
            res.data.assistant.choices?.[0]?.message?.content ||
            res.data.assistant.message?.content ||
            res.data.assistant.text ||
            JSON.stringify(res.data.assistant);
        } else {
          assistantText = String(res.data.assistant);
        }

        const meta = res.data.meta || null;
        const assistantMsg = { role: "assistant", content: assistantText, meta };
        pushMessage(assistantMsg);

        return { assistantText, meta };
      }

      const assistantText =
        res.data?.choices?.[0]?.message?.content ||
        res.data?.choices?.[0]?.text ||
        "Извините, ответ не получен.";
      const assistantMsg = { role: "assistant", content: assistantText };
      pushMessage(assistantMsg);

      return { assistantText, meta: null };
    } catch (err) {
      console.error("sendMessage error", err?.response?.data || err?.message || err);
      const errorMsg = { role: "assistant", content: "Ошибка сети или LLM. Попробуйте ещё раз." };
      pushMessage(errorMsg);
      return { assistantText: errorMsg.content, meta: null };
    }
  }

  async function addGoalFromCalc(meta) {
    try {
      if (!meta || (!meta.amount && !meta.monthlyPayment)) {
        const errMsg = { role: "assistant", content: "Нужны данные расчёта для создания цели." };
        pushMessage(errMsg);
        return { ok: false, message: "Bad meta" };
      }

      const amount = Number(meta.amount || (meta.monthlyPayment * (meta.months || 12)));
      const months = Number(meta.months || 12);
      const title = meta.title || `Кредит ${amount.toLocaleString("ru-RU")} ₸ — ${months} мес`;

      const targetAmount = Math.round(Number(meta.monthlyPayment ? meta.monthlyPayment * months : amount));

      const res = await api.post("/goals", {
        title,
        targetAmount,
        months,
      });

      const created = res.data;
      const assistantMsg = {
        role: "assistant",
        content: `Готово — цель "${created.title}" создана. Я добавил её в ваш список целей.`,
        meta: { action: "goal_created", goalId: created.id },
      };
      pushMessage(assistantMsg);

      return { ok: true, created };
    } catch (e) {
      console.error("addGoalFromCalc error", e?.response?.data || e?.message || e);
      const assistantMsg = { role: "assistant", content: "Не удалось создать цель. Попробуйте позже." };
      pushMessage(assistantMsg);
      return { ok: false, error: e };
    }
  }

  
  function openProductAdvisor(meta) {
    const assistantMsg = {
      role: "assistant",
      content:
        "Хорошо — показываю подходящие продукты. Перейдите в раздел «Продукты», я уже передал контекст поиска.",
      meta: { action: "open_products", context: meta },
    };
    pushMessage(assistantMsg);
    return assistantMsg.meta;
  }

  return {
    history,
    sendMessage,
    addGoalFromCalc,
    openProductAdvisor,
    setHistory, 
  };
}
