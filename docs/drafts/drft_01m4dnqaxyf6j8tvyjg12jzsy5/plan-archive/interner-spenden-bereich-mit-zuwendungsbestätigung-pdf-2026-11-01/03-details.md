## Hinweis zur Datenbank
Die neuen Ablagen für Spenden und Vereinsdaten werden erst wirksam, wenn du diesen Entwurf übernimmst. Vorher kann ich den Bereich bauen, aber noch nicht mit echten Daten testen.

## Technische Details
- **Auth:** E-Mail/Passwort über Lovable Cloud; Tabelle `user_roles` (Rolle `vorstand`) + `has_role()`-Funktion; geschützte Routen unter `src/routes/_authenticated/` (`/verwaltung`, `/verwaltung/spenden`, `/verwaltung/einstellungen`), Login unter `/login`. Erstes Vorstandskonto wird nach der Registrierung manuell freigeschaltet.
- **Staged Migration (additiv):** `spenden` (id, vorname, nachname, strasse, plz, ort, betrag numeric > 0, zuwendungsdatum, verzicht_aufwand bool, bestaetigung_nr, bestaetigt_am, created_at), `vereins_einstellungen` (eine Zeile: steuernummer, finanzamt, bescheid_art, bescheid_datum, zweck, ort, unterzeichner, unterschrift_pfad, maschinell_angezeigt bool). RLS: nur `vorstand` darf lesen/schreiben; kein anon-Zugriff.
- **Speicher:** privater Bucket `unterschriften`, Zugriff nur für `vorstand`.
- **PDF:** clientseitig mit `pdf-lib` (läuft ohne Server-Laufzeitprobleme), A4, Layout nach BMF-Muster „Bestätigung über Geldzuwendungen“; Betrag-in-Worten-Funktion mit Tests (z. B. 36 → „sechsunddreißig“, 1250,50 → „eintausendzweihundertfünfzig Euro fünfzig Cent“). Wasserzeichen „MUSTER – nicht gültig“, solange Steuernummer/Bescheid fehlen.
- **Server-Funktion** `vergibBestaetigungsnummer` (requireSupabaseAuth, Rollenprüfung) vergibt fortlaufende Nummer und setzt `bestaetigt_am`; erneutes Erzeugen liefert Duplikat-Kennzeichnung.
- Seiten erhalten `noindex`; kein Link in der öffentlichen Navigation, nur ein dezenter „Vorstand“-Link im Footer.
