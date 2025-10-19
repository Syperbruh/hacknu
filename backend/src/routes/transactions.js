const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.post('/', async (req, res) => {
  try {
    const { accountId, amount, type = 'expense', category, note } = req.body;
    if (!accountId || !amount) return res.status(400).json({ error: 'accountId and amount required' });

    const tx = await prisma.transaction.create({
      data: {
        accountId: Number(accountId),
        amount: Math.round(Number(amount)),
        type,
        category,
        note,
      }
    });

    await prisma.account.update({
      where: { id: Number(accountId) },
      data: { balance: { increment: Math.round(Number(amount)) } } // amount positive for income, negative for expense
    });

    res.json(tx);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});

router.get('/', async (req, res) => {
  try {
    const accountId = req.query.accountId ? Number(req.query.accountId) : null;
    if (accountId) {
      const txs = await prisma.transaction.findMany({ where: { accountId }, orderBy: { createdAt: 'desc' }});
      return res.json(txs);
    }
    const txs = await prisma.transaction.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    res.json(txs);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});

module.exports = router;
