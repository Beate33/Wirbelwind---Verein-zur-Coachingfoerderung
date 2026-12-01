# Förder-Board: Förderantrag, Coach-Zugang und Admin-Dashboard

Der Verein steuert den gesamten Ablauf: Familien beantragen, Coaches reichen ihre Rechnung ein, der Vorstand prüft und zahlt den Zuschuss direkt an den Coach. Die Familie zahlt dem Coach nur noch den Eigenanteil. Alles wird jetzt gebaut, bleibt aber versteckt, bis ihr es freigebt.

## Der Ablauf

```text
Familie            Coach                     Vorstand (Admin)
Förderantrag  -->  (im Antrag genannt oder   Antrag prüfen -> bewilligen / ablehnen
+ Nachweis         aus dem Netzwerk gewählt)
                   Rechnung + Nachweis  -->  Rechnung prüfen -> Zuschuss freigeben
                   einreichen                Überweisung erledigt -> abhaken
```

## 1. Förderantrag (für Familien, ohne Anmeldung)
- Neue Seite „Förderung beantragen", vorerst nicht in der Navigation verlinkt.
- Angaben: Kontaktperson, Kind/Jugendliche:r (Vorname, Alter), Anliegen, **„Welcher Coach?" als offenes Textfeld** mit Hinweis „Noch keinen? Schau gern in unser Coach-Netzwerk" (Link zur Coach-Seite). Kein Vorschlag durch den Verein.
- Nachweis der Bedürftigkeit als Datei-Upload (z. B. Bescheid), sicher gespeichert, nur für den Vorstand sichtbar.
- Datenschutz-Einwilligung, Bestätigungsseite, Mail an vereinwirbelwind@gmail.com.

## 2. Coach-Zugang (mit Anmeldung)
- Coaches registrieren sich mit E-Mail und Passwort; der Vorstand schaltet sie frei.
- Keine zugewiesenen Fallakten: Der Coach reicht selbst einen **Zuschussantrag zur Rechnung** ein – Name des Coachees bzw. Bezug zum bewilligten Antrag, Rechnungsbetrag, Rechnungs-PDF als Nachweis, Bankverbindung (einmal im Profil hinterlegt).
- Der Coach sieht nur seine eigenen Einreichungen und deren Status (eingereicht, geprüft, überwiesen).

## 3. Admin-Dashboard (für dich / den Vorstand)
- Anmeldung nur für freigeschaltete Admins; Rolle sicher in der Datenbank gespeichert.
- Übersichten: Förderanträge, Coach-Einreichungen, Coaches (freischalten/sperren).
- Pro Antrag: Nachweis ansehen, bewilligen/ablehnen, Notiz.
- Pro Rechnung: Zuschuss wird automatisch mit dem **festen Satz von 60 %** berechnet (Rechnungsbetrag × 60 %), die Familie zahlt dem Coach 40 %. Status „freigegeben" → „überwiesen".
- Der Satz ist an einer Stelle im Dashboard hinterlegt und später änderbar.
- Schutz gegen Missbrauch: Eine Rechnung kann nur zu einem bewilligten Antrag eingereicht werden, gleiche Rechnung nicht doppelt, jede Statusänderung wird mit Datum und Person protokolliert.

## 4. Auszahlung – der „easy way"
Eine vollautomatische Auszahlung an Coaches über einen Online-Zahlungsanbieter ist für Vereine nicht praktikabel: Diese Dienste sind fürs **Einnehmen** von Geld gedacht, nicht fürs Auszahlen an Dritte, und verlangen aufwendige Prüfungen jedes Coaches. Stattdessen:
- Im Dashboard ein Knopf **„Sammelüberweisung herunterladen"**: erzeugt eine SEPA-Datei aller freigegebenen Zuschüsse, die du in deinem Online-Banking mit einem Klick hochlädst. Danach alle als „überwiesen" markieren.
- Kosten: SEPA-Überweisungen sind in der Regel gebührenfrei – ein Gebührenabzug entfällt damit.
- Spätere Erweiterung (z. B. Spenden online empfangen) bleibt möglich.

## Offen / von dir zu liefern
- Wer außer dir Admin wird.
- Freischaltung des Förderantrags in der Navigation, sobald Gemeinnützigkeit und Spenden da sind.

## Technische Details
- Neue Tabellen: `foerderantraege`, `coach_profile` (inkl. IBAN, freigeschaltet), `zuschuss_einreichungen`, `einstellungen` (zuschuss_satz), `status_protokoll`; Rollen in `user_roles` + `has_role()` (admin, coach).
- RLS: anon nur INSERT auf Förderanträge; Coach liest/schreibt nur eigene Profile/Einreichungen; Admin alles über `has_role`. Zuschussbetrag serverseitig berechnet (Trigger), nicht vom Coach.
- Privater Storage-Bucket `nachweise` (Upload anon für Antragsnachweis, Coaches eigener Ordner, Lesen nur Admin) mit signierten URLs.
- Login-Seite `/auth` (E-Mail/Passwort + Google), geschützte Routen unter `_authenticated/` (`/admin`, `/coach`); Sitzungsabhängiger Login-Link im Footer.
- Server-Funktionen mit `requireSupabaseAuth` + Rollenprüfung; SEPA-XML (pain.001) serverseitig erzeugt, Vereins-IBAN als Auftraggeber.
- Mail-Benachrichtigungen über bestehende Gmail-Verbindung.
- Tests für Zuschussberechnung und „nur bewilligte Anträge".
