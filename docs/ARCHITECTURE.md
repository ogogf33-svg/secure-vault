Architecture decisions

Overview
- Messaging layer: Matrix (Synapse) for rapid, self-hostable deployment and E2EE (Olm/Megolm).
- Identity: username/email by default; phone optional. WebAuthn (passkeys) is the recommended primary authentication method.
- Push: push-manager accepts encrypted payloads and forwards opaque blobs to FCM/APNs. Clients decrypt locally.
- Storage: attachments encrypted client-side and stored as ciphertext in object storage.

Why Matrix?
- Mature ecosystem, Element client, federation optional. Good balance between features and deployability.

Privacy hardening applied
- Contact discovery off by default.
- Client-side encrypted backups only.
- Minimal server logging and explicit retention policy.

Components
- synapse: Matrix homeserver (Postgres + Redis)
- web: web client (matrix-js-sdk/Element starter)
- server/push: push gateway stub, handles tokens and forwards encrypted payloads
