const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function toNumberSafe(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}


router.get("/", async (req, res) => {
  try {
    const goals = await prisma.goal.findMany({ orderBy: { createdAt: "desc" } });
    res.json(goals);
  } catch (e) {
    console.error("GET /api/goals error:", e);
    res.status(500).json({ error: "Ошибка при получении целей" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, targetAmount, months } = req.body;

    if (!title || title.toString().trim() === "") {
      return res.status(400).json({ error: "Не указано название цели" });
    }

    const target = toNumberSafe(targetAmount);
    const m = toNumberSafe(months);

    if (target === null || target <= 0) {
      return res.status(400).json({ error: "Неверная сумма цели" });
    }
    if (m === null || m <= 0) {
      return res.status(400).json({ error: "Неверный срок в месяцах" });
    }

    const goal = await prisma.goal.create({
      data: {
        title: title.toString().trim(),
        targetAmount: Math.round(target),
        months: Math.round(m),
        savedAmount: 0,
      },
    });

    res.status(201).json(goal);
  } catch (e) {
    console.error("POST /api/goals error:", e);
    res.status(500).json({ error: "Ошибка при создании цели" });
  }
});

router.post("/:id/deposit", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const amount = toNumberSafe(req.body.amount);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Неверный id цели" });
    }
    if (amount === null || amount <= 0) {
      return res.status(400).json({ error: "Неверная сумма для внесения" });
    }

    const goal = await prisma.goal.findUnique({ where: { id } });
    if (!goal) {
      return res.status(404).json({ error: "Цель не найдена" });
    }

    const updated = await prisma.goal.update({
      where: { id },
      data: { savedAmount: { increment: Math.round(amount) } },
    });

    res.json(updated);
  } catch (e) {
    console.error(`POST /api/goals/${req.params.id}/deposit error:`, e);
    res.status(500).json({ error: "Ошибка при добавлении вклада" });
  }
});

router.delete("/:id", async (req, res) => {
  console.log("📨 DELETE request received for goal id =", req.params.id);
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Неверный id цели" });
    }

    const existing = await prisma.goal.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Цель не найдена" });

    await prisma.goal.delete({ where: { id } });
    res.json({ message: "Цель удалена" });
  } catch (e) {
    console.error("DELETE /api/goals/:id error:", e);
    res.status(500).json({ error: "Ошибка при удалении цели" });
  }
});


module.exports = router;
