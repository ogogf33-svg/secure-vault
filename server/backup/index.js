// Simple backup receiver (server) - stores ciphertext blobs to disk
// WARNING: This stores ciphertext only. In production, use secure storage (S3) and proper ACLs.

const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(bodyParser.json({ limit: '1mb' }));

const BACKUP_DIR = process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups');
fs.mkdirSync(BACKUP_DIR, { recursive: true });

app.post('/backup', (req, res) => {
  const { userId, salt, iv, backup } = req.body;
  if (!userId || !backup || !iv || !salt) return res.status(400).json({ error: 'missing' });
  const filename = path.join(BACKUP_DIR, `${userId}-${Date.now()}.json`);
  const payload = { userId, salt, iv, backup, createdAt: new Date().toISOString() };
  fs.writeFileSync(filename, JSON.stringify(payload));
  return res.json({ ok: true, file: filename });
});

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT_BACKUP || 3200;
app.listen(PORT, () => console.log('Backup receiver running on', PORT));
