Push Manager README

This push manager is intentionally privacy-minded:
- It stores device tokens and optional public keys.
- It accepts encrypted payloads from the server and forwards them as opaque blobs to FCM/APNs.
- It never attempts to decrypt message contents.

How to use:
- Client registers via POST /register with { userId, deviceId, token, type, publicKey }
- Server sends encrypted messages to POST /notify with { userId, encryptedPayload }

Deployment:
- Provide FCM/APNs credentials via environment variables or secrets.
- Implement provider forwarding in server/push/index.js where noted.
