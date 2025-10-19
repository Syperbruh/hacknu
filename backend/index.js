
require('dotenv').config();
console.log('🔐 dotenv loaded, OPENAI_KEY present:', !!process.env.OPENAI_KEY);
const express = require('express');
const { PrismaClient } = require('@prisma/client');

const userRouter = require('./src/routes/user');
const accountsRouter = require('./src/routes/accounts');
const txRouter = require('./src/routes/transactions');
const summaryRouter = require('./src/routes/summary');
const chatRouter = require('./src/routes/chat');
const goalsRouter = require('./src/routes/goals');
const computeRouter = require('./src/routes/compute');
const productsRouter = require('./src/routes/products'); 

const prisma = new PrismaClient();
const app = express();

app.use(express.json());

const FRONTEND_ORIGIN = "http://localhost:5173";
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use('/api/user', userRouter);
app.use('/api/accounts', express.json(), accountsRouter);
app.use('/api/transactions', txRouter);
app.use('/api/summary', summaryRouter);
app.use('/api/chat', chatRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/compute', computeRouter);
app.use('/api/products', productsRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));

app.post('/api/chat', async (req, res) => {
  try {
  } catch (err) {
    console.error('LLM error:', err);
    let details = {};
    try {
      if (err.response) {
        details.status = err.response.status;
        details.body = err.response.data ?? null;
      } else if (err.body) {
        details.body = err.body;
      } else {
        details.message = err.message;
      }
    } catch (ex) {
      console.error('Error extracting LLM error details', ex);
    }
    res.status(502).json({ error: 'LLM error', details });
  }
});
