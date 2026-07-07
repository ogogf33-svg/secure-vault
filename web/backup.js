// Client-side encrypted backup helper
// - deriveKeyFromPassphrase(passphrase) -> CryptoKey
// - encryptBackup(key, jsonObject) -> { ciphertext, iv, salt }
// - uploadBackup(userId, backupBlob) -> server stores ciphertext

async function deriveKeyFromPassphrase(passphrase, saltBase64) {
  const enc = new TextEncoder();
  const passKey = await window.crypto.subtle.importKey('raw', enc.encode(passphrase), { name: 'PBKDF2' }, false, ['deriveKey']);
  const salt = saltBase64 ? Uint8Array.from(atob(saltBase64), c => c.charCodeAt(0)) : window.crypto.getRandomValues(new Uint8Array(16));
  const key = await window.crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, passKey, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  return { key, salt: btoa(String.fromCharCode(...salt)) };
}

async function encryptBackup(keyCryptoKey, obj) {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoder = new TextEncoder();
  const plaintext = encoder.encode(JSON.stringify(obj));
  const ciphertext = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keyCryptoKey, plaintext);
  return { ciphertext: btoa(String.fromCharCode(...new Uint8Array(ciphertext))), iv: btoa(String.fromCharCode(...iv)) };
}

async function uploadBackup(userId, passphrase, backupObject) {
  const { key, salt } = await deriveKeyFromPassphrase(passphrase);
  const { ciphertext, iv } = await encryptBackup(key, backupObject);
  const body = { userId, salt, iv, backup: ciphertext };
  const resp = await fetch('/backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return resp.json();
}

export { deriveKeyFromPassphrase, encryptBackup, uploadBackup };
