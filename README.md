# Wirbelwind

website für meinen Verein erstellen

## Aufbau

- Reine Webseite (Vite + TanStack Router), wird bei jedem Push auf `main` per GitHub Action zu Netcup hochgeladen.
- Datenbank, Anmeldung und Dateiablage: Supabase (`supabase/setup.sql`).
- Mails: `public/api/*.php` senden per SMTP über post@wirbelwind-verein.de.

```sh
bun install
bun run dev
```
