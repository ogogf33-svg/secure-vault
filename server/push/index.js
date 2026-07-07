// Simple Push Manager stub
// Endpoints:
// POST /register  { userId, deviceId, token, type }
// POST /notify    { userId, message }

const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// In-memory store for demo. In production use a DB.
const devices = {};

app.post('/register', (req, res) => {
  const { userId, deviceId, token, type } = req.body;
  if (!userId || !deviceId || !token) return res.status(400).json({ error: 'missing' });
  devices[userId] = devices[userId] || {};
  devices[userId][deviceId] = { token, type };
  return res.json({ ok: true });
});

app.post('/notify', async (req, res) => {
  const { userId, message } = req.body;
  if (!userId || !message) return res.status(400).json({ error: 'missing' });
  const userDevices = devices[userId] || {};
  // Forward to FCM/APNs — not implemented here. Log for demo.
  console.log('notify', userId, message, userDevices);
  return res.json({ delivered: Object.keys(userDevices).length });
});

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Push manager running on', PORT));
