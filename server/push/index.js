// Push Manager: privacy-minded handler
// Stores device tokens and accepts encrypted payloads.
// It does NOT attempt to decrypt message contents. Forwarding to FCM/APNs should send opaque payloads.

const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// In-memory store for demo. Use a DB (Postgres) in production.
const devices = {}; // { userId: { deviceId: { token, type, publicKey } } }

// Register a device with its token and optional public key for push encryption
app.post('/register', (req, res) => {
  const { userId, deviceId, token, type, publicKey } = req.body;
  if (!userId || !deviceId || !token) return res.status(400).json({ error: 'missing' });
  devices[userId] = devices[userId] || {};
  devices[userId][deviceId] = { token, type, publicKey };
  // Do NOT store any message content or sensitive metadata.
  return res.json({ ok: true });
});

// Notify: accepts encryptedPayload (opaque) and forwards to registered device tokens
app.post('/notify', async (req, res) => {
  const { userId, encryptedPayload } = req.body;
  if (!userId || !encryptedPayload) return res.status(400).json({ error: 'missing' });
  const userDevices = devices[userId] || {};
  // In production, forward to FCM/APNs using provider SDKs.
  // The payload must be sent as-is (opaque blob). FCM/APNs cannot decrypt the payload.
  // We return a summary count for debugging.
  console.log('notify request for', userId, 'devices:', Object.keys(userDevices).length);
  // TODO: implement provider forwarding (FCM/APNs) using environment secrets. Do not log payload.
  return res.json({ delivered: Object.keys(userDevices).length });
});

app.post('/unregister', (req, res) => {
  const { userId, deviceId } = req.body;
  if (!userId || !deviceId) return res.status(400).json({ error: 'missing' });
  if (devices[userId]) delete devices[userId][deviceId];
  return res.json({ ok: true });
});

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Push manager running on', PORT));
