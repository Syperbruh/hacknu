const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!email) return res.status(400).json({ error: 'email required' });

    let user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      user = await prisma.user.update({ where: { email }, data: { name }});
    } else {
      user = await prisma.user.create({ data: { name, email }});
    }
    res.json(user);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({ where: { id }, include: { accounts: true }});
    if (!user) return res.status(404).json({ error: 'not found' });
    res.json(user);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});

module.exports = router;
