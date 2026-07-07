# Web client — Quickstart

This is a minimal React web client built on matrix-js-sdk. It's intentionally small and privacy-focused (no telemetry, no analytics) and intended to be used with the feature/reinit-messaging branch services (Synapse homeserver, push-manager, backup service).

Quick dev run

1. Install dependencies
   cd web
   npm ci

2. Start dev server
   npm run dev

3. Use a local Synapse instance (see docker-compose.yml at repo root) and create test users. Then login with your Matrix user id and password.

Notes
- This client is a minimal demonstration: it currently supports login via password, joining a room and sending/receiving text messages. E2EE support requires matrix-js-sdk client cli options to enable encryption and the user to set up device keys — for a production-ready client integrate full Element/Matrix-js-sdk encryption flows.
- WebAuthn and push registration flows are implemented via separate auth and push-manager services in the repo. See server/push and server/auth for stubs and examples.
