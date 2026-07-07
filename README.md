# Secure Vault — Privacy-first Messaging (AGPL-3.0)

Updated decisions (chosen defaults):
- Protocol & stack: Matrix (Synapse) + Element/Matrix-js-sdk frontend
- Identity: username/email by default; phone optional
- Authentication: WebAuthn (passkeys) recommended; password fallback optional
- Push: encrypted push payloads; push-manager forwards opaque blobs to FCM/APNs
- License: AGPL-3.0-or-later

What I changed/added in the feature branch:
- privacy docs, contribution guidelines, issue template
- architecture docs and a purge script for user data
- improved push manager: registers tokens + accepts encrypted payloads (no decryption server-side)
- WebAuthn client helper stub in web/

Next steps for you (required before production):
1. Set secrets in GitHub or your host: POSTGRES_PASSWORD, SYNAPSE registration secret, FCM/APNS creds, LETSENCRYPT_EMAIL.
2. Follow Synapse docs to generate config/signing keys and create admin account.
3. Implement provider forwarding in server/push/index.js with your FCM/APNs keys (not committed).
4. Test with two clients (Element Web + another client) for E2EE and push flows.

I will not merge into main without your explicit confirmation. Review branch: feature/reinit-messaging
