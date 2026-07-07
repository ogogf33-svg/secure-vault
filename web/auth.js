// Minimal WebAuthn helpers (placeholder)
// In production use established libraries and robust error handling.

async function registerStart(email) {
  const resp = await fetch('/_matrix/client/r0/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({email}) });
  return resp.json();
}

async function webauthnCreate(options) {
  // options.challenge and options.user.id must be ArrayBuffer
  const cred = await navigator.credentials.create({ publicKey: options });
  // send cred to server as ArrayBuffer->base64
  return cred;
}

async function loginStart(identifier) {
  const resp = await fetch('/auth/webauthn/login/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier }) });
  return resp.json();
}

export { registerStart, webauthnCreate, loginStart };
