require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Cho phép Lovable.app / trình duyệt gọi GET API
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, x-ingest-key');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const INGEST_KEY = process.env.INGEST_KEY || 'doi-mat-khau-cua-ban';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let bananaRaidCastleJobIds = [];

// 1. Nhận Job ID từ trình duyệt của bạn
app.post('/api/banana-raidcastle/ingest', (req, res) => {
  if (req.headers['x-ingest-key'] !== INGEST_KEY) {
    return res.status(401).json({ status: 'error', message: 'Sai key' });
  }

  const rawList = Array.isArray(req.body?.job_ids) ? req.body.job_ids : [];
  const validIds = rawList
    .map((x) => String(x || '').trim().toLowerCase())
    .filter((x) => UUID_REGEX.test(x));

  bananaRaidCastleJobIds = [...new Set([...validIds, ...bananaRaidCastleJobIds])].slice(0, 20);
  res.json({ status: 'success', total: bananaRaidCastleJobIds.length });
});

// 2. API riêng: CHỈ trả Job ID Raid Castle
app.get('/api/banana-raidcastle/jobids', (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10) || 20, 1), 20);
  res.json({
    status: 'success',
    data: bananaRaidCastleJobIds.slice(0, limit)
  });
});

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});
