# Mitgliedsantrag als Online-Formular

## Ziel
Eine eigene Seite „Mitglied werden“ bildet den vorgegebenen Mitgliedsantrag vollständig ab. Jede Person kann Mitglied werden; Coach-Qualifikation und Sichtbarkeit auf der Wirbelwind-Karte bleiben freiwillige Zusatzangaben.

## Umsetzung
- Neue Seite `/mitglied-werden` im bestehenden Wirbelwind-Design erstellen und von der Startseite sowie der Coach-Seite verlinken.
- Abschnitte aus der Vorlage übernehmen:
  - Persönliche Angaben: Vorname, Nachname, E-Mail, Telefon, Anschrift, PLZ und Ort.
  - Mitgliedschaft: frei wählbarer Jahresbeitrag, mindestens 36 €; Anerkennung von Satzung und Beitragsordnung.
  - Freiwillige Qualifikation: IPE-Coach und/oder RIT-Trainer:in sowie Angaben zum Nachweis.
  - Freiwillige Kartensichtbarkeit: Ja/Nein; bei „Ja“ gezielte Freigabe von Name, Ort, Bezeichnung/Qualifikation und Website.
  - Datenschutz und Erklärung zur Aufnahmeentscheidung durch den Vorstand.
  - Ort, Datum und ausgeschriebener Name als digitale Unterschrift.
- Eingaben im Browser und nochmals vor der Benachrichtigung prüfen; Beitrag unter 36 €, fehlende Pflichtangaben oder fehlende Einwilligungen werden verständlich angezeigt.
- Antrag sicher in der bestehenden Mitglieder-Datenablage speichern. Die vorhandene Tabelle wird nur um die zusätzlichen freiwilligen Felder und Erklärungsangaben erweitert; Zugriffe bleiben auf das Einreichen beschränkt.
- Nach erfolgreicher Speicherung eine E-Mail mit allen Angaben an `vereinwirbelwind@gmail.com` senden. Ein E-Mail-Fehler lässt den bereits gespeicherten Antrag nicht verloren gehen.
- Eine klare Bestätigung nach dem Absenden anzeigen.

## Technische Details
- Zusätzliche Felder werden per additiver Datenbankänderung ergänzt, inklusive Längen- und Beitragsprüfung.
- Die vorhandenen gemeinsamen Formularbausteine und die bestehende Gmail-Benachrichtigung werden wiederverwendet.
- Die Seite erhält eigene Suchmaschinen-Metadaten und wird für Mobilgeräte sowie Desktop geprüft.

## Prüfung
- Pflichtfeld- und Mindestbeitragsprüfung testen.
- Kartensichtbarkeit und optionale Coach-Angaben testen.
- Erfolgreiches Speichern, Bestätigungsansicht und E-Mail-Auslösung prüfen.
- Startseite, Coach-Seite und neue Formularseite auf kleinen und großen Ansichten kontrollieren.
