const express = require("express");
const router = express.Router();
const axios = require("axios");
const { chatCompletion } = require("../services/llm"); 
function detectIntent(text) {
  const t = (text || "").toLowerCase();

  if (/цель|накопить|копить|отложить|хочу купить|мечтаю|хочу накопить|сохранить/i.test(t)) {
    return "goal_add";
  }
  if (/кредит|платеж|платёж|расчет кредита|рассчитать платеж|ежемесячный платеж|ипотека|рассчитай/i.test(t)) {
    return "loan_calc";
  }
  if (/вклад|депозит|инвести|инвестиц/i.test(t)) {
    return "product_select";
  }
  if (/стресс|плохо|уставш|груст|депресс|тревог/i.test(t)) {
    return "emotional_support";
  }
  return "general";
}

function wantsLoanCalc(text) {
  if (!text) return false;
  return /кредит|платеж|платёж|расчет кредита|рассчитать платеж|ежемесячный платеж|ипотека/i.test(text.toLowerCase());
}

async function computeLoan(amount, rate, months) {
  try {
    const res = await axios.post("http://localhost:5000/api/compute/loan", { amount, rate, months });
    return res.data; 
  } catch (e) {
    console.error("computeLoan error:", e?.response?.data || e.message || e);
    return null;
  }
}

function extractTextFromLLMResponse(resp) {
  if (!resp) return "";
  if (typeof resp === "string") return resp;
  if (resp.choices && Array.isArray(resp.choices) && resp.choices[0]) {
    const ch = resp.choices[0];
    if (ch.message && ch.message.content) return ch.message.content;
    if (ch.text) return ch.text;
  }
  if (resp.message && resp.message.content) return resp.message.content;
  try { return JSON.stringify(resp); } catch { return String(resp); }
}

router.post("/", async (req, res) => {
  try {
    console.log("=== /api/chat called ===");
    const messages = req.body.messages || [];
    const lastMsg = messages.length ? messages[messages.length - 1] : null;
    const lastText = lastMsg ? (lastMsg.content || "") : "";

    console.log("Last message:", lastText);

    const t = (lastText || "").toLowerCase();
    const mood = /стресс|плохо|депресс|тревог/i.test(t) ? "negative"
               : /спасибо|класс|рад|здорово/i.test(t) ? "positive"
               : "neutral";

    const intent = detectIntent(lastText);
    console.log("Detected intent:", intent);

    if (intent === "loan_calc" || wantsLoanCalc(lastText)) {
      console.log("Handling loan_calc for:", lastText);
      const nums = (lastText.match(/\d+/g) || []).map(n => Number(n));
      const amount = nums[0] || 1000000;
      const rate = nums[1] || 12;
      const months = nums[2] || 12;

      const calc = await computeLoan(amount, rate, months);
      console.log("computeLoan result:", calc);
      if (calc && calc.monthlyPayment) {
        const assistantText = `💳 Для кредита ${amount.toLocaleString('ru-RU')}₸ на ${months} мес под ${rate}% ежемесячный платёж ≈ ${calc.monthlyPayment.toLocaleString('ru-RU')}₸. Хотите добавить это в цели или подобрать продукт?`;
        return res.json({
          assistant: assistantText,
          meta: { action: "loan_calc", amount, rate, months, monthlyPayment: calc.monthlyPayment }
        });
      } else {
        console.log("computeLoan failed — falling back to LLM");
      }
    }

    if (intent === "goal_add") {
      console.log("Handling goal_add for:", lastText);
      const nums = (lastText.match(/\d[\d\s]*/g) || []).map(s => Number(String(s).replace(/\s/g, "")));
      const amount = nums.length ? nums[0] : null;
      const title = (lastText.replace(/\d[\d\s]*/g, "").trim() || "Новая цель").replace(/^хочу|я хочу|хочу /i, "").trim();
      const assistantText = amount
        ? `Отлично — цель "${title}" на ${amount.toLocaleString('ru-RU')}₸. Добавить в список целей?`
        : `Отлично — расскажите чуть больше: сколько хотите накопить и за какой срок?`;
      return res.json({
        assistant: assistantText,
        meta: { action: "add_goal", rawText: lastText, parsed: { title, amount } }
      });
    }

    if (intent === "product_select") {
      console.log("Handling product_select for:", lastText);
      const assistantText = `Хорошо — могу подобрать вклад/инвестиции под вашу цель. Расскажите ваш горизонт и допустимый риск (низкий/средний/высокий).`;
      return res.json({ assistant: assistantText, meta: { action: "product_select" } });
    }

    if (intent === "emotional_support") {
      console.log("Handling emotional_support for:", lastText);
      const assistantText = `Жаль слышать, что вы испытываете трудности. Если хотите — расскажите, что именно тревожит. Я могу предложить не только финансовые шаги, но и простые упражнения для снижения стресса.`;
      return res.json({ assistant: assistantText, meta: { action: "emotional_support" } });
    }

    const systemMessage = {
      role: "system",
      content: `Ты — доброжелательный банковский помощник Zaman. Пользователь mood=${mood}. Отвечай коротко, полезно, и давай практичные шаги.`
    };
    const enhancedMessages = [systemMessage, ...messages];

    console.log("Calling chatCompletion with messages length:", enhancedMessages.length);
    const llmResp = await chatCompletion(enhancedMessages);
    console.log("LLM raw resp:", (typeof llmResp === "object") ? JSON.stringify(llmResp).slice(0,1000) : String(llmResp).slice(0,1000));
    const assistantText = extractTextFromLLMResponse(llmResp) || "Извините, я не могу сейчас сформулировать ответ.";

    return res.json({ assistant: assistantText, meta: { mood } });
  } catch (err) {
  console.error('chat route error full:', {
    message: err?.message,
    code: err?.code,
    stack: err?.stack,
    respStatus: err?.response?.status,
    respData: err?.response?.data
  });

  if (err?.response && err.response.data) {
    return res.status(502).json({ error: 'LLM error', details: err.response.data });
  }

  res.status(500).json({ error: 'chat error', message: err?.message || 'unknown' });
}
});

module.exports = router;
