// Push Manager with provider forwarding for FCM and APNs
// - Accepts encryptedPayload (opaque) and forwards to FCM/APNs as-is
// - Stores device entries with optional publicKey (for encrypted push schemes)
// - Requires env vars for provider credentials; no secrets are committed

const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

let firebaseAdmin = null;
let apn = null;
let fcmAvailable = false;
let apnAvailable = false;

// Try to load providers if credentials are present
try {
  if (process.env.FCM_SERVICE_ACCOUNT_JSON) {
    firebaseAdmin = require('firebase-admin');
    const serviceAccount = JSON.parse(process.env.FCM_SERVICE_ACCOUNT_JSON);
    firebaseAdmin.initializeApp({ credential: firebaseAdmin.credential.cert(serviceAccount) });
    fcmAvailable = true;
    console.log('FCM configured');
  }
} catch (e) {
  console.warn('FCM not configured or invalid service account JSON');
}

try {
  if (process.env.APNS_KEY || process.env.APNS_KEY_PATH) {
    apn = require('apn');
    const apnOptions = {};
    if (process.env.APNS_KEY) {
      // APNS_PRIVATE_KEY is expected to be the PEM contents
      apnOptions.token = {
        key: process.env.APNS_KEY,
        keyId: process.env.APNS_KEY_ID,
        teamId: process.env.APNS_TEAM_ID
      };
    } else if (process.env.APNS_KEY_PATH) {
      apnOptions.token = {
        key: fs.readFileSync(process.env.APNS_KEY_PATH, 'utf8'),
        keyId: process.env.APNS_KEY_ID,
        teamId: process.env.APNS_TEAM_ID
      };
    }
    apnOptions.production = process.env.APNS_PRODUCTION === '1';
    var apnProvider = new apn.Provider(apnOptions);
    apnAvailable = true;
    console.log('APNs configured');
  }
} catch (e) {
  console.warn('APNs not configured or invalid credentials');
}

const app = express();
app.use(bodyParser.json({ limit: '512kb' }));

// In-memory store for demo; replace with DB in production
const devices = {}; // { userId: { deviceId: { token, type, publicKey } } }

function ensureUserDevices(userId) {
  devices[userId] = devices[userId] || {};
  return devices[userId];
}

app.post('/register', (req, res) => {
  const { userId, deviceId, token, type, publicKey } = req.body;
  if (!userId || !deviceId || !token) return res.status(400).json({ error: 'missing' });
  const uds = ensureUserDevices(userId);
  uds[deviceId] = { token, type, publicKey, registeredAt: new Date().toISOString() };
  return res.json({ ok: true });
});

app.get('/devices/:userId', (req, res) => {
  const { userId } = req.params;
  const uds = devices[userId] || {};
  // Do not leak tokens in public APIs in production. This endpoint is for admin/debug only.
  return res.json({ devices: uds });
});

app.delete('/devices/:userId/:deviceId', (req, res) => {
  const { userId, deviceId } = req.params;
  if (devices[userId] && devices[userId][deviceId]) {
    delete devices[userId][deviceId];
  }
  return res.json({ ok: true });
});

// Notify: accepts encryptedPayload (opaque) and forwards to registered device tokens
app.post('/notify', async (req, res) => {
  const { userId, encryptedPayload } = req.body;
  if (!userId || !encryptedPayload) return res.status(400).json({ error: 'missing' });
  const userDevices = devices[userId] || {};
  const deviceIds = Object.keys(userDevices);

  // Forward to FCM
  if (fcmAvailable) {
    const messages = deviceIds.filter(did => userDevices[did].type === 'fcm').map(did => ({
      token: userDevices[did].token,
      data: { p: encryptedPayload }, // 'p' = opaque payload (base64)
      android: { priority: 'high' }
    }));
    if (messages.length > 0) {
      try {
        // firebase-admin supports sendAll
        const resp = await firebaseAdmin.messaging().sendAll(messages.map(m => ({ token: m.token, data: m.data, android: m.android })));
        // Do NOT log payloads, only counts
        console.log('FCM sendAll success:', resp.successCount, 'fail:', resp.failureCount);
      } catch (e) {
        console.warn('FCM send error', e.message || e);
      }
    }
  }

  // Forward to APNs
  if (apnAvailable) {
    const apnDeviceTokens = deviceIds.filter(did => userDevices[did].type === 'apns').map(did => userDevices[did].token);
    if (apnDeviceTokens.length > 0) {
      try {
        const notification = new apn.Notification();
        // Put encrypted payload inside custom field; aps should be minimal
        notification.rawPayload = { e: encryptedPayload };
        notification.contentAvailable = true;
        // Do not set alert/body that leaks content
        const result = await apnProvider.send(notification, apnDeviceTokens);
        console.log('APNs result:', result.sent.length, 'sent, failures:', result.failed.length);
      } catch (e) {
        console.warn('APNs send error', e.message || e);
      }
    }
  }

  return res.json({ delivered: deviceIds.length });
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
