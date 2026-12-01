import { createFileRoute, Link } from "@tanstack/react-router";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";
import { CoachMap } from "@/components/coach-map";
import { useQuery } from "@tanstack/react-query";
import { FOKUS_LABEL, ladeCoaches, type Coach } from "@/data/coaches";
import { useCallback, useState } from "react";
import { CoachAnfrageDialog } from "@/components/coach-anfrage-dialog";

const LOGO = logoAsset.url;

const TITEL = "Unsere Coaches – Wirbelwind";
const BESCHREIBUNG =
  "Das Coach-Netzwerk von Wirbelwind: erfahrene Coaches und Reflexintegrations-Anbieter, die geförderte Familien begleiten.";

export const Route = createFileRoute("/coaches")({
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
  component: Coaches,
});

function Coaches() {
  const { data: COACHES = [] } = useQuery({ queryKey: ["oeffentliche_coaches"], queryFn: ladeCoaches });
  const [anfrageAn, setAnfrageAn] = useState<Coach | null>(null);
  const oeffneAnfrage = useCallback((c: Coach) => setAnfrageAn(c), []);
  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased selection:bg-brand/20">
      <header>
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
          <nav className="flex items-center gap-6 text-sm text-slate-soft">
            <Link to="/" className="transition-colors hover:text-slate-ink">
              Startseite
            </Link>
            <Link
              to="/anfrage"
              className="rounded-full bg-leaf/15 px-4 py-2 font-semibold text-leaf-deep transition-colors hover:bg-leaf/25"
            >
              Anfrage stellen
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 pt-8 pb-4 md:pt-14">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            Das Netzwerk
          </p>
          <h1 className="mt-4 max-w-[24ch] text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            Die Coaches hinter Wirbelwind.
          </h1>
          <p className="mt-5 max-w-[56ch] text-pretty text-lg text-slate-soft">
            Unser Netzwerk verbindet Familien mit erfahrenen Coaches und
            Reflexintegrations-Anbietern vor Ort – Menschen, die geförderte Begleitung mit
            Herz und Fachwissen leisten.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-8">
          {COACHES.length === 0 && (
            <div className="mb-5 rounded-2xl bg-mist-deep/60 px-5 py-4 text-sm text-slate-soft ring-1 ring-black/5">
              Wir tragen gerade die ersten Coaches in unser Netzwerk ein – die Karte füllt
              sich in Kürze. Du coachst selbst oder arbeitest reflexintegrativ?{" "}
              <a
                href="mailto:post@wirbelwind-verein.de"
                className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
              >
                Melde dich gern.
              </a>
            </div>
          )}
          <CoachMap coaches={COACHES} onAnfrage={oeffneAnfrage} />
          <CoachAnfrageDialog coach={anfrageAn} onClose={() => setAnfrageAn(null)} />
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20 md:pb-28">
          {COACHES.length > 0 ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {COACHES.map((coach) => (
                <div
                  key={`${coach.name}-${coach.lat}-${coach.lng}`}
                  className="rounded-2xl bg-mist/70 p-6 ring-1 ring-black/5"
                >
                  <p className="font-display text-xl font-medium tracking-tight">{coach.name}</p>
                  <p className="mt-1 text-sm text-slate-soft">{coach.ort}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {coach.fokus.map((f) => (
                      <span
                        key={f}
                        className={
                          f === "coaching"
                            ? "rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-deep"
                            : "rounded-full bg-leaf/15 px-3 py-1 text-xs font-semibold text-leaf-deep"
                        }
                      >
                        {FOKUS_LABEL[f]}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnfrageAn(coach)}
                    className="mt-5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-deep"
                  >
                    Anfrage senden
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-brand px-8 py-8 text-mist sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-medium tracking-tight">
                Du bist Coach oder Reflexintegrations-Anbieter?
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm text-pretty text-mist/80">
                Schließe dich unserem Netzwerk an und begleite geförderte Familien in deiner
                Region – wir begleiten dich bei Anfrage, Zuschuss und Organisation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/mitglied-werden"
                className="rounded-full bg-mist px-5 py-3 font-semibold text-brand-deep transition-colors hover:bg-mist-deep"
              >
                Mitglied werden
              </Link>
              <Link
                to="/"
                className="rounded-full px-5 py-3 font-semibold text-mist ring-1 ring-mist/40 transition-colors hover:ring-mist"
              >
                Zur Startseite
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-ink text-mist/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src={LOGO}
              alt="Wirbelwind Logo"
              className="size-9 rounded-full bg-white object-cover"
            />
            <p className="font-display text-lg font-medium text-mist">Wirbelwind</p>
          </div>
          <p className="text-xs">
            Verein für Coachingförderung · Finanzierung über Spenden ·{" "}
            <Link
              to="/datenschutz"
              className="underline decoration-mist/40 underline-offset-2 transition-colors hover:text-mist"
            >
              Datenschutzerklärung
            </Link>
            {" · "}
            <Link
              to="/impressum"
              className="underline decoration-mist/40 underline-offset-2 transition-colors hover:text-mist"
            >
              Impressum
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
