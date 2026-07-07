# Privacy Policy & Principles

Dieses Projekt ist privacy‑first konzipiert. Kurz zusammengefasst:

- E2EE by default: Nachrichten werden clientseitig mit Olm/Megolm verschlüsselt; Server kann Inhalte nicht lesen.
- Keine Telefonbuch‑Uploads: Kontakt‑Synchronisation ist standardmäßig deaktiviert. Invite‑Links/QR sind empfohlen.
- Push‑Privacy: Push‑Payloads werden verschlüsselt clientseitig; der Push‑Gateway/FCM/APNs sieht nur opaque Blobs und Tokens.
- Keine Telemetrie oder Tracking: keine Analytics oder Crash‑Reporter mit PII in default Konfiguration.
- Minimale Logs & klare Löschpolitik: Logs werden nur für Routing/Health geführt, kurzzeitig gehalten und regelmäßig rotiert.

Wenn du Nutzerdaten löschen willst, nutze scripts/purge_user.sh.
