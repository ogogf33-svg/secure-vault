# Secure Vault — Privacy-first Messaging (AGPL-3.0)

Dies ist ein Privacy-fokussiertes Messaging‑Projekt (privacy-first messenger) basierend auf Open Standards. Ziel: sichere, selbst‑hostbare Kommunikation mit Ende‑zu‑Ende‑Verschlüsselung (E2EE), Push‑Notifications und minimaler Datensammlung.

Wichtig: Dieses Repo ist unter AGPL‑3.0‑or‑later lizenziert. Server‑seitige Änderungen müssen offengelegt werden, wenn der Dienst betrieben wird.

Hauptkomponenten (Skeleton)
- Matrix Homeserver (Synapse) via Docker Compose
- Webclient (Element/Matrix-js-sdk) minimal starter
- Push Manager (Node.js stub) zur Registrierung von Push‑Tokens und Weiterleitung an FCM/APNs
- Deployment‑Hinweise (Traefik/Let’s Encrypt)
- Datenschutz‑ und Backup‑Scripts

Privacy‑Principles
- Keine Sammlung unnötiger Metadaten
- E2EE (Olm/Megolm) für Nachrichten: Schlüssel verbleiben beim Nutzer
- Keine Telemetrie, keine Analytics‑Tracker in default setup

Schnellstart (lokal, Development)
1. Kopiere .env.example → .env und fülle Werte (keine Secrets in Repo): PASSWORDS, DATABASE_URL, etc.
2. Starten (nur lokal, Test‑Setup):
   docker compose up --build
3. Webclient unter http://localhost:8080 (Traefik/nginx) erreichbar (Development kann Ports direkt nutzen)

Wichtige Next Steps nach Merge
- Setze GitHub/Host‑Secrets: DB_PASSWORD, SYNAPSE_SECRET, FCM_SERVER_KEY, APNS_CERT (nicht im Repo!)
- Richte DNS und TLS (Let’s Encrypt) in infra/traefik.yml
- Erstelle Mail‑Domain/Accounts falls nötig (für Invite/Password Reset)
- Teste E2EE‑Flows mit zwei Clients

Organisation des Repos
- docker-compose.yml — orchestriert synapse, postgres, redis, traefik
- web/ — minimal web client starter
- server/push/ — Node.js push manager (registrieren/notify endpoints)
- infra/ — Traefik configs, TLS notes
- scripts/ — init/backup/restore scripts

Contributing
Wenn du beitragen willst, öffne PRs gegen feature‑branches. Für produktive Deploys: sichere Secrets in GitHub/Host, richte Monitoring und Backups.

Kontakt
Projekt-Owner: ogogf33-svg (Ben Weisz)

