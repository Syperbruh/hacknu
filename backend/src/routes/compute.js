const express = require("express");
const router = express.Router();

function toNum(v, fallback = null) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}


router.post("/loan", (req, res) => {
  try {
    const amount = toNum(req.body.amount);
    const rate = toNum(req.body.rate);
    const months = toNum(req.body.months);

    if (amount === null || amount <= 0) return res.status(400).json({ error: "Неверная сумма" });
    if (rate === null || rate <= 0) return res.status(400).json({ error: "Неверная ставка" });
    if (months === null || months <= 0) return res.status(400).json({ error: "Неверный срок (месяцы)" });

    const monthlyRate = rate / 100 / 12;
    let monthlyPayment;
    if (monthlyRate === 0) {
      monthlyPayment = amount / months;
    } else {
      const pow = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (amount * monthlyRate * pow) / (pow - 1);
    }
    monthlyPayment = Math.round(monthlyPayment);

    return res.json({ monthlyPayment });
  } catch (err) {
    console.error("compute/loan error:", err);
    return res.status(500).json({ error: "compute error" });
  }
});

module.exports = router;
