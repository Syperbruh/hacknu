
const express = require('express');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const router = express.Router();
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const FILE = path.join(DATA_DIR, 'accounts.json');

function load() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(FILE)) {
      fs.writeFileSync(FILE, JSON.stringify([]), 'utf8');
      return [];
    }
    return JSON.parse(fs.readFileSync(FILE, 'utf8') || '[]');
  } catch (e) {
    console.error('accounts load error', e);
    return [];
  }
}
function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

router.get('/', (req, res) => {
  const accounts = load();
  res.json(accounts);
});

router.post('/', (req, res) => {
  const { name, balance = 0, salary = 0, notes = '' } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  const accounts = load();
  const item = { id: randomUUID(), name, balance: Number(balance), salary: Number(salary), notes };
  accounts.push(item);
  save(accounts);
  res.status(201).json(item);
});

router.put('/:id', (req, res) => {
  const id = req.params.id;
  const accounts = load();
  const idx = accounts.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  const { name, balance, salary, notes } = req.body || {};
  accounts[idx] = { ...accounts[idx], ...(name !== undefined ? { name } : {}), ...(balance !== undefined ? { balance: Number(balance) } : {}), ...(salary !== undefined ? { salary: Number(salary) } : {}), ...(notes !== undefined ? { notes } : {}) };
  save(accounts);
  res.json(accounts[idx]);
});

router.delete('/:id', (req, res) => {
  const id = req.params.id;
  let accounts = load();
  const before = accounts.length;
  accounts = accounts.filter(a => a.id !== id);
  if (accounts.length === before) return res.status(404).json({ error: 'not found' });
  save(accounts);
  res.status(204).end();
});

module.exports = router;
