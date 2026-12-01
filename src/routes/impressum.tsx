import { createFileRoute, Link } from "@tanstack/react-router";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

const LOGO = logoAsset.url;

const TITEL = "Impressum – Wirbelwind";
const BESCHREIBUNG =
  "Impressum des Vereins Wirbelwind – Verein für Coachingförderung: Kontakt, Vertretung und rechtliche Angaben.";

export const Route = createFileRoute("/impressum")({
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
  component: Impressum,
});

function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="scroll-mt-24">
      <h2 className="font-display text-xl font-medium tracking-tight sm:text-2xl">{titel}</h2>
      <div className="mt-4 space-y-3 text-slate-soft">{children}</div>
    </section>
  );
}

function Impressum() {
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
          Impressum
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
          Angaben gemäß § 5 DDG
        </h1>

        <div className="mt-12 space-y-10">
          <Abschnitt titel="Anbieter">
            <p className="not-italic">
              Wirbelwind – Verein für Coachingförderung
              <br />
              Uelzener Str. 4
              <br />
              21406 Melbeck
              <br />
              Deutschland
            </p>
          </Abschnitt>

          <Abschnitt titel="Kontakt">
            <p>
              E-Mail:{" "}
              <a
                href="mailto:post@wirbelwind-verein.de"
                className="font-semibold text-brand transition-colors hover:text-brand-deep"
              >
                post@wirbelwind-verein.de
              </a>
            </p>
          </Abschnitt>

          <Abschnitt titel="Vertretungsberechtigt">
            <p>
              Beate Hauk (1. Vorsitzende) – vertritt den Verein allein.
            </p>
          </Abschnitt>

          <Abschnitt titel="Vereinsregister">
            <p>
              Wirbelwind – Verein für Coachingförderung ist ein nicht eingetragener Verein; eine
              Registernummer ist daher nicht vorhanden.
            </p>
          </Abschnitt>

          <Abschnitt titel="Umsatzsteuer">
            <p>
              Der Verein ist gemeinnützig und damit umsatzsteuerlich nicht veranlagt; eine
              Umsatzsteuer-Identifikationsnummer ist nicht vorhanden.
            </p>
          </Abschnitt>
        </div>

        <p className="mt-16 text-sm text-slate-soft">
          Hinweise zum Umgang mit deinen Daten findest du in unserer{" "}
          <Link
            to="/datenschutz"
            className="font-semibold text-brand transition-colors hover:text-brand-deep"
          >
            Datenschutzerklärung
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
