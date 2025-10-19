const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId ? Number(req.query.userId) : null;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    const accounts = await prisma.account.findMany({ where: { userId }});
    const totalBalance = accounts.reduce((s, a) => s + (Number(a.balance) || 0), 0);

    const since = new Date(); since.setDate(since.getDate() - 30);
    const txs = await prisma.transaction.findMany({
      where: { account: { userId }, createdAt: { gte: since } }
    });

    const monthlyIncome = txs.filter(t => t.amount > 0).reduce((s,t) => s + t.amount, 0);
    const monthlyExpenses = txs.filter(t => t.amount < 0).reduce((s,t) => s + Math.abs(t.amount), 0);

    res.json({ accounts, totalBalance, monthlyIncome, monthlyExpenses });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});

module.exports = router;
