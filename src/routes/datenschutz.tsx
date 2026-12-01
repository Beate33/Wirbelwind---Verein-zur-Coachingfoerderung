import { createFileRoute, Link } from "@tanstack/react-router";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

const LOGO = logoAsset.url;

const TITEL = "Datenschutzerklärung – Wirbelwind";
const BESCHREIBUNG =
  "Erfahre, welche Daten der Verein Wirbelwind – Verein für Coachingförderung verarbeitet, wie lange wir sie speichern und welche Rechte du hast.";

export const Route = createFileRoute("/datenschutz")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITEL },
      { name: "description", content: BESCHREIBUNG },
      { property: "og:title", content: TITEL },
      { property: "og:description", content: BESCHREIBUNG },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Datenschutz,
});

function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="scroll-mt-24">
      <h2 className="font-display text-xl font-medium tracking-tight sm:text-2xl">{titel}</h2>
      <div className="mt-4 space-y-3 text-slate-soft">{children}</div>
    </section>
  );
}

function Datenschutz() {
  return (
    <div className="min-h-screen bg-background">
      <header className="relative z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={LOGO}
              alt="Wirbelwind Logo"
              className="size-11 rounded-full bg-white object-cover ring-1 ring-black/5"
            />
            <div className="leading-none">
              <p className="font-display text-xl font-semibold tracking-tight">Wirbelwind</p>
              <p className="mt-1 text-xs text-slate-soft">Verein für Coachingförderung</p>
            </div>
          </Link>
          <Link
            to="/"
            className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-slate-ink/15 transition-colors hover:ring-slate-ink/40"
          >
            Zurück zur Startseite
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-24">
        <p className="text-xs font-semibold tracking-[0.2em] text-leaf-deep uppercase">
          Datenschutz
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
          Datenschutzerklärung
        </h1>
        <p className="mt-4 text-pretty text-slate-soft">
          Vertrauen ist die Grundlage unserer Arbeit – auch im Umgang mit deinen Daten. Hier
          erfährst du, welche Informationen wir speichern, wofür wir sie verwenden und welche
          Rechte du hast. Stand: Oktober 2026.
        </p>

        <div className="mt-12 space-y-10">
          <Abschnitt titel="1. Verantwortlicher">
            <p>
              Verantwortlich für die Datenverarbeitung auf dieser Website ist:
            </p>
            <p className="not-italic">
              Wirbelwind – Verein für Coachingförderung
              <br />
              Uelzener Str. 4, 21406 Melbeck
              <br />
              E-Mail:{" "}
              <a
                href="mailto:post@wirbelwind-verein.de"
                className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
              >
                post@wirbelwind-verein.de
              </a>
            </p>
          </Abschnitt>

          <Abschnitt titel="2. Welche Daten wir verarbeiten">
            <p>
              Wir sammeln keine Daten automatisch und verwenden keine Analyse- oder Tracking-Werkzeuge.
              Es werden nur die Angaben verarbeitet, die du uns selbst über unsere Formulare oder per
              E-Mail mitteilst:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-foreground">Coaching-Anfrage</strong> über das Formular „Anfrage
                stellen“: für wen das Anliegen ist (Kind, Jugendliche*r, du selbst), Name, E-Mail-Adresse,
                Telefonnummer (freiwillig), Thema (Coaching, Reflexintegration), deine Nachricht sowie
                Datum und Uhrzeit des Absendens.
              </li>
              <li>
                <strong className="text-foreground">Mitgliedsantrag</strong> über das Formular „Mitglied
                werden“: Vor- und Nachname, E-Mail-Adresse, Telefonnummer, Anschrift, gewünschter
                Jahresbeitrag, freiwillige Angaben zu deiner Qualifikation als Coach bzw. Trainer:in,
                gegebenenfalls die Angaben, die du für die Wirbelwind-Karte freigibst, sowie Ort, Datum
                und dein Name als Bestätigung des Antrags.
              </li>
              <li>
                <strong className="text-foreground">E-Mail-Kontakt</strong>: Wenn du uns direkt
                schreibst, verarbeiten wir deine E-Mail-Adresse und deine Nachrichten.
              </li>
            </ul>
          </Abschnitt>

          <Abschnitt titel="3. Wofür wir die Daten verwenden">
            <p>
              Wir verwenden deine Angaben ausschließlich, um:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>deine Coaching-Anfrage zu lesen, uns bei dir zu melden und einen Zuschuss zu prüfen,</li>
              <li>deinen Mitgliedsantrag zu bearbeiten und deine Mitgliedschaft zu verwalten,</li>
              <li>
                deine Fragen per E-Mail zu beantworten und dir Rückmeldung zu geben.
              </li>
            </ul>
            <p>
              Die rechtlichen Grundlagen sind deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die
              Bearbeitung deines Antrags bzw. Antrags auf Mitgliedschaft vor Vertragsschluss
              (Art. 6 Abs. 1 lit. b DSGVO) und unser berechtigtes Interesse an einer ordnungsgemäßen
              Vereinsarbeit (Art. 6 Abs. 1 lit. f DSGVO).
            </p>
          </Abschnitt>

          <Abschnitt titel="4. Weitergabe von Daten">
            <p>
              Deine Daten werden vertraulich behandelt und nicht verkauft. Eine Weitergabe erfolgt nur:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                an die Coaches in unserem Netzwerk – und nur mit deinem ausdrücklichen Einverständnis,
                wenn du das wünschst. Das Zuschuss-Modell läuft über die Coaches; wir besprechen jede
                Weitergabe vorher mit dir.
              </li>
              <li>
                auf der Wirbelwind-Karte – ausschließlich die Angaben, die du als Coach selbst und
                freiwillig zur Veröffentlichung freigibst (Name, Ort, Qualifikation, Website). Du kannst
                diese Freigabe jederzeit widerrufen.
              </li>
            </ul>
            <p>
              Anfragen und Anträge werden bei Absenden in der Datenbank des Anbieters unserer Website
              gespeichert und an die Vereins-E-Mail-Adresse weitergeleitet, damit wir sie bearbeiten
              können. Alle Personen im Verein, die diese Daten sehen, sind zur Verschwiegenheit verpflichtet.
            </p>
          </Abschnitt>

          <Abschnitt titel="5. Speicherdauer">
            <p>
              Wir speichern deine Daten nur so lange, wie es für den jeweiligen Zweck nötig ist:
              Coaching-Anfragen, bis das Anliegen abgeschlossen ist, Mitgliedsdaten für die Dauer deiner
              Mitgliedschaft sowie über den gesetzlichen Aufbewahrungsfristen hinaus erforderliche
              Unterlagen. Danach löschen wir deine Daten oder anonymisieren sie. Möchtest du eine
              frühere Löschung, schreib uns einfach – sie erfolgt dann, sofern keine gesetzlichen
              Pflichten entgegenstehen.
            </p>
          </Abschnitt>

          <Abschnitt titel="6. Deine Rechte">
            <p>Du hast jederzeit das Recht auf:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Auskunft über deine gespeicherten Daten (Art. 15 DSGVO),</li>
              <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
              <li>Löschung deiner Daten (Art. 17 DSGVO),</li>
              <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
              <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
              <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO).</li>
            </ul>
            <p>
              Eine erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen –
              formlos, am einfachsten per E-Mail an{" "}
              <a
                href="mailto:post@wirbelwind-verein.de"
                className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
              >
                post@wirbelwind-verein.de
              </a>
              . Zudem hast du das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, z.
              B. bei der Landesbeauftragten für den Datenschutz Niedersachsen.
            </p>
          </Abschnitt>

          <Abschnitt titel="7. Keine Cookies, kein Tracking">
            <p>
              Diese Website setzt keine Cookies zu Marketing- oder Analyse-Zwecken und bindet keine
              Tracking-Dienste ein. Für die Darstellung der Karte nutzen wir Kartenmaterial von
              OpenStreetMap; dabei wird deine IP-Adresse technisch bedingt an den Kartenanbieter
              übertragen. Wenn du das nicht möchtest, kannst du uns die Coaches in deiner Nähe auch
              einfach per E-Mail oder Telefon nennen lassen.
            </p>
          </Abschnitt>

          <Abschnitt titel="8. Änderungen dieser Erklärung">
            <p>
              Wir passen diese Datenschutzerklärung an, wenn sich unsere Website oder die Rechtslage
              ändert. Auf dieser Seite findest du immer die aktuelle Fassung.
            </p>
          </Abschnitt>
        </div>

        <p className="mt-16 text-sm text-slate-soft">
          Fragen zum Datenschutz? Schreib uns an{" "}
          <a
            href="mailto:post@wirbelwind-verein.de"
            className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
          >
            post@wirbelwind-verein.de
          </a>{" "}
          oder schau auf der{" "}
          <Link
            to="/"
            className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
          >
            Startseite
          </Link>{" "}
          vorbei. Alle rechtlichen Angaben findest du in unserem{" "}
          <Link
            to="/impressum"
            className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
          >
            Impressum
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
