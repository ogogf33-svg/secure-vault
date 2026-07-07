# Expanded README notes

Added components and next-step instructions for encrypted push, WebAuthn verification, and encrypted backups.

Key next steps (technical)
- Provide provider credentials as environment variables (FCM_SERVICE_ACCOUNT_JSON, APNS_KEY/KEY_PATH, APNS_KEY_ID, APNS_TEAM_ID)
- Start push manager: cd server/push && npm ci && npm start
- Start backup receiver: cd server/backup && npm ci && npm start
- Implement full WebAuthn verification using a library like @simplewebauthn/server for proper attestation and signature checks.
- Integrate client push flow: generate push keypair on client, register publicKey + token, encrypt push payloads before sending to /notify.

Security reminders
- Do NOT store service account JSON or private keys in repository. Use GitHub Secrets or host environment files with proper permissions.
- Test with staging infra before production.
