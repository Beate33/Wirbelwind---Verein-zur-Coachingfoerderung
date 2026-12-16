import { createFileRoute, Link } from "@tanstack/react-router";
import heroImage from "@/assets/coaching-hero.jpg";
import kontaktImage from "@/assets/kontakt-haende.jpg";
import logoUrl from "@/assets/logo-wirbelwind.png";
import { EmailLink } from "@/components/email-link";
import { SpendenKasten } from "@/components/spenden-kasten";

const LOGO = logoUrl;

const TITEL = "Sponsoren gesucht – Wirbelwind, Verein für Coachingförderung";
const BESCHREIBUNG =
  "Wirbelwind sucht Sponsoren: Unterstütze Coaching und Reflexintegration für Kinder und Jugendliche aus finanziell oder sozial belasteten Familien.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITEL },
      { name: "description", content: BESCHREIBUNG },
      { property: "og:title", content: TITEL },
      { property: "og:description", content: BESCHREIBUNG },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased selection:bg-brand/20">
      <header className="relative z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src={LOGO}
              alt="Wirbelwind Logo"
              className="size-11 rounded-full bg-white object-cover ring-1 ring-black/5"
            />
            <div className="leading-none">
              <p className="font-display text-xl font-semibold tracking-tight">Wirbelwind</p>
              <p className="mt-1 text-xs text-slate-soft">Verein für Coachingförderung</p>
            </div>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-slate-soft md:flex">
            <a href="#mission" className="transition-colors hover:text-slate-ink">
              Mission
            </a>
            <a href="#angebote" className="transition-colors hover:text-slate-ink">
              Angebote
            </a>
            <Link to="/material" className="transition-colors hover:text-slate-ink">
              Material
            </Link>
            <Link to="/coaches" className="transition-colors hover:text-slate-ink">
              Coaches
            </Link>
            <Link to="/mitglied-werden" className="transition-colors hover:text-slate-ink">
              Mitglied werden
            </Link>
            <a href="#ablauf" className="transition-colors hover:text-slate-ink">
              So funktioniert's
            </a>
            <a href="#kontakt" className="transition-colors hover:text-slate-ink">
              Kontakt
            </a>
            <Link
              to="/anfrage"
              className="rounded-full bg-leaf/15 px-4 py-2 font-semibold text-leaf-deep transition-colors hover:bg-leaf/25"
            >
              Anfrage stellen
            </Link>
          </nav>
          <a
            href="#spenden"
            className="hidden md:inline-block rounded-full bg-brand px-4 py-2 text-sm font-semibold text-mist transition-colors hover:bg-brand-deep"
          >
            Spenden
          </a>
          <details className="group relative md:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full ring-1 ring-slate-ink/15 [&::-webkit-details-marker]:hidden" aria-label="Menü öffnen">
              <span className="flex w-5 flex-col gap-1.5">
                <span className="h-0.5 rounded bg-slate-ink" />
                <span className="h-0.5 rounded bg-slate-ink" />
                <span className="h-0.5 rounded bg-slate-ink" />
              </span>
            </summary>
            <nav onClick={(e) => e.currentTarget.parentElement?.removeAttribute("open")} className="absolute right-0 mt-3 flex w-64 flex-col gap-1 rounded-2xl bg-mist p-3 text-sm shadow-xl ring-1 ring-black/5">
              <a href="#mission" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Mission</a>
              <a href="#angebote" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Angebote</a>
              <Link to="/material" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Material</Link>
              <Link to="/coaches" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Coaches</Link>
              <Link to="/mitglied-werden" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Mitglied werden</Link>
              <a href="#ablauf" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">So funktioniert's</a>
              <a href="#kontakt" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Kontakt</a>
              <a href="#spenden" className="rounded-xl px-4 py-2.5 hover:bg-mist-deep">Spenden</a>
              <Link to="/anfrage" className="mt-1 rounded-full bg-brand px-4 py-2.5 text-center font-semibold text-mist">Anfrage stellen</Link>
            </nav>
          </details>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="drift-1 absolute -top-10 -left-10 size-72 rounded-full bg-brand/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="drift-2 absolute top-40 right-0 size-80 rounded-full bg-leaf/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pt-10 pb-20 md:pt-16 md:pb-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-mist-deep px-4 py-1.5 text-xs font-semibold tracking-[0.15em] text-brand-deep uppercase">
              Gemeinsam für starke Kinder
            </span>
            <h1 className="mt-6 max-w-[20ch] text-balance font-display text-[3.25rem] leading-[1.02] font-medium tracking-tight sm:text-6xl lg:text-7xl">
              Aus dem <span className="text-brand italic">Wirbelwind</span> wird ein sanfter Wind,
              der trägt.
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg text-pretty text-slate-soft">
              Wir fördern Kinder und Jugendliche aus finanziell oder sozial belasteten Familien mit
              einem Zuschuss zu Coaching und Reflexintegration – dann, wenn emotionale Belastungen
              oder Schulprobleme ihre Ursache ganz woanders haben.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#helfen"
                className="rounded-full bg-brand px-5 py-3.5 font-semibold text-mist transition-colors hover:bg-brand-deep"
              >
                Coaching ermöglichen
              </a>
              <Link
                to="/mitglied-werden"
                className="rounded-full px-5 py-3.5 font-semibold text-slate-ink ring-1 ring-slate-ink/15 transition-colors hover:ring-slate-ink/40"
              >
                Mitglied werden
              </Link>
            </div>
            <SpendenKasten />
            <p className="mt-4 text-xs text-slate-soft">
              Gerade suchen wir auch{" "}
              <a href="#helfen" className="font-semibold text-brand-deep underline underline-offset-2">Sponsoren</a>{" "}
              – vielleicht magst du dabei sein?
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative">
              <img
                src={heroImage}
                alt="Coach im ruhigen Gespräch mit einem nachdenklichen Kind am Tisch"
                width={1088}
                height={1360}
                className="aspect-[4/5] w-full rounded-2xl object-cover outline-1 -outline-offset-1 outline-black/5"
              />
              <div className="absolute -bottom-5 -left-5 max-w-[220px] rounded-2xl bg-mist/80 px-5 py-4 ring-1 ring-black/5 backdrop-blur">
                <p className="font-display text-lg leading-tight font-medium">Ruhe statt Druck</p>
                <p className="mt-1 text-xs text-slate-soft">Ein sicherer Raum zum Atmen.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="mission" className="bg-mist-deep/50">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                Die Aufgabe
              </p>
              <h2 className="mt-4 max-w-[30ch] text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
                Hinter Schulproblemen steckt oft mehr.
              </h2>
            </div>
            <div className="space-y-5 text-lg text-pretty text-slate-soft lg:col-span-7">
              <p>
                Manche Kinder und Jugendliche kämpfen mit Ängsten, Rückzug oder wiederkehrenden
                Konflikten. Die eigentliche Ursache liegt oft tiefer – und wird in der Schule nicht
                gesehen.
              </p>
              <p>
                Coaching und Reflexintegration können hier helfen. Für viele Familien ist das
                finanziell aber nicht erreichbar. Genau hier setzen wir an: Wir übernehmen einen
                großen Teil der Kosten, damit Hilfe nicht am Geld scheitert.
              </p>
            </div>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {[
              {
                nr: "01",
                titel: "Emotionale Belastung",
                text: "Angst, Unsicherheit und innere Unruhe, die den Alltag prägen.",
              },
              {
                nr: "02",
                titel: "Schulische Auswirkung",
                text: "Konzentration, Motivation und soziale Beziehungen leiden.",
              },
              {
                nr: "03",
                titel: "Fehlende Mittel",
                text: "Familien brauchen professionelle Begleitung, die sie nicht bezahlen können.",
              },
            ].map((k) => (
              <div key={k.nr} className="rounded-2xl bg-mist/70 p-6 ring-1 ring-black/5">
                <p className="font-display text-3xl font-medium text-brand">{k.nr}</p>
                <p className="mt-3 font-semibold">{k.titel}</p>
                <p className="mt-1 text-sm text-slate-soft">{k.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="angebote" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-[40ch]">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            Unsere Angebote
          </p>
          <h2 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            Zwei Wege, ein Ziel: Stabilität.
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-mist/70 p-8 ring-1 ring-black/5">
            <div className="grid size-14 place-items-center rounded-2xl bg-brand/10 font-display text-2xl font-semibold text-brand">
              C
            </div>
            <h3 className="mt-6 font-display text-2xl font-medium tracking-tight">Coaching</h3>
            <p className="mt-3 text-pretty text-slate-soft">
              Einzelsitzungen mit erfahrenen Coaches, die Kinder und Jugendliche auf ihrem Weg
              begleiten – empathisch, praxisnah und auf Augenhöhe.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-soft">
              <li className="flex gap-2">
                <span className="text-brand">›</span> Individuelle Zielsetzung
              </li>
              <li className="flex gap-2">
                <span className="text-brand">›</span> Regelmäßige Begleitung
              </li>
              <li className="flex gap-2">
                <span className="text-brand">›</span> Einbezug der Familie
              </li>
            </ul>
          </div>
          <div className="rounded-3xl bg-mist/70 p-8 ring-1 ring-black/5">
            <div className="grid size-14 place-items-center rounded-2xl bg-leaf/15 font-display text-2xl font-semibold text-leaf-deep">
              R
            </div>
            <h3 className="mt-6 font-display text-2xl font-medium tracking-tight">
              Reflexintegration
            </h3>
            <p className="mt-3 text-pretty text-slate-soft">
              Sanfte körperbasierte Arbeit, die frühkindliche Reflexmuster integriert und dem
              Nervensystem hilft, zur Ruhe zu kommen.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-soft">
              <li className="flex gap-2">
                <span className="text-leaf-deep">›</span> Beruhigung im Körper
              </li>
              <li className="flex gap-2">
                <span className="text-leaf-deep">›</span> Weniger innere Anspannung
              </li>
              <li className="flex gap-2">
                <span className="text-leaf-deep">›</span> Mehr Präsenz im Alltag
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="material" className="bg-mist-deep/50">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center md:py-24">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            Kostenloses Material
          </p>
          <h2 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            Workshop: Wer steuert eigentlich <span className="text-brand italic">wen?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-pretty text-slate-soft">
            Ein fertiges Workshop-Paket rund um Smartphone, Aufmerksamkeit und
            Selbstbestimmung – offen für alle Altersstufen und Gruppen, 90–120 Minuten. Frei
            für alle, die es nutzen möchten.
          </p>
          <Link
            to="/material"
            className="mt-8 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-mist transition-colors hover:bg-brand-deep"
          >
            Zum Material
          </Link>
        </div>
      </section>

      <section id="ablauf" className="bg-slate-ink text-mist">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-[44ch]">
            <p className="text-xs font-semibold tracking-[0.18em] text-leaf uppercase">
              So funktioniert's
            </p>
            <h2 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
              Wie aus deiner Spende ein Zuschuss zum Coaching wird.
            </h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-4">
            {[
              { nr: "1", titel: "Spende", text: "Deine Spende fließt in unseren Förderfonds." },
              {
                nr: "2",
                titel: "Förderantrag",
                text: "Du stellst den Antrag als Familie selbst oder gemeinsam mit deinem Coach.",
              },
              {
                nr: "3",
                titel: "Zuschuss",
                text: "Der Verein übernimmt 60 % der Kosten der Sitzungen.",
              },
              {
                nr: "4",
                titel: "Stabilität",
                text: "Kinder gewinnen Ruhe und Halt für ihren Alltag.",
              },
            ].map((s) => (
              <div key={s.nr}>
                <span className="font-display text-5xl font-medium text-leaf">{s.nr}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.titel}</h3>
                <p className="mt-2 text-sm text-pretty text-mist/70">{s.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-sm text-mist/50">
            Bei bewilligter Förderung übernimmt der Verein fest 60 % der Kosten; der Eigenanteil
            der Familie beträgt 40 %. Förderung, sofern Fördermittel vorhanden sind. Das Verfahren befindet sich derzeit noch im Aufbau.
          </p>
        </div>
      </section>

      <section id="helfen" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-[40ch]">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
            So hilfst du
          </p>
          <h2 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            Drei Wege, etwas zu bewegen.
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="flex flex-col rounded-3xl bg-brand p-8 text-mist">
            <p className="text-xs font-semibold tracking-[0.18em] text-mist/70 uppercase">
              Für Sponsoren &amp; Spender
            </p>
            <h3 className="mt-4 font-display text-2xl font-medium tracking-tight">
              Werde Sponsor
            </h3>
            <p className="mt-3 flex-1 text-pretty text-mist/80">
              Wir sind im Aufbau und suchen Sponsoren. Mit deiner Unterstützung machst du die
              ersten Zuschüsse möglich, die Kindern und Jugendlichen professionelle Begleitung
              eröffnen. Magst du mit uns ins Gespräch kommen?
            </p>
            <a
              href="#kontakt"
              className="mt-6 self-start rounded-full bg-mist px-5 py-2.5 font-semibold text-brand-deep transition-colors hover:bg-mist-deep"
            >
              Sponsor werden
            </a>
          </div>
          <div
            id="coaches"
            className="flex flex-col rounded-3xl bg-mist/70 p-8 ring-1 ring-black/5"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-leaf-deep uppercase">
              Für Coaches
            </p>
            <h3 className="mt-4 font-display text-2xl font-medium tracking-tight">
              Werde Coach
            </h3>
            <p className="mt-3 flex-1 text-pretty text-slate-soft">
              Du coachst oder arbeitest reflexintegrativ? Schließe dich unserem Netzwerk an und
              begleite geförderte Familien.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/coaches"
                className="rounded-full bg-brand px-5 py-2.5 font-semibold text-mist transition-colors hover:bg-brand-deep"
              >
                Das Netzwerk ansehen
              </Link>
              <Link
                to="/mitglied-werden"
                className="rounded-full px-5 py-2.5 font-semibold ring-1 ring-slate-ink/15 transition-colors hover:ring-slate-ink/40"
              >
                Beitreten
              </Link>
            </div>
          </div>
          <div className="flex flex-col rounded-3xl bg-mist/70 p-8 ring-1 ring-black/5">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-deep uppercase">
              Für Familien
            </p>
            <h3 className="mt-4 font-display text-2xl font-medium tracking-tight">
              Coaching anfragen
            </h3>
            <p className="mt-3 flex-1 text-pretty text-slate-soft">
              Du suchst Unterstützung für dein Kind, eine*n Jugendliche*n oder dich selbst?
              Reiche dein Anliegen vertraulich ein.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/anfrage"
                className="rounded-full bg-brand px-5 py-2.5 font-semibold text-mist transition-colors hover:bg-brand-deep"
              >
                Anfrage einreichen
              </Link>
              <Link
                to="/foerderung"
                className="rounded-full px-5 py-2.5 font-semibold ring-1 ring-slate-ink/15 transition-colors hover:ring-slate-ink/40"
              >
                Förderantrag stellen
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-soft">Förderung, sofern Fördermittel vorhanden sind.</p>
          </div>
        </div>
      </section>

      <section id="kontakt" className="bg-mist-deep/50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:py-28 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Kontakt</p>
            <h2 className="mt-4 max-w-[24ch] text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
              Wir freuen uns auf deine Nachricht.
            </h2>
            <p className="mt-5 max-w-[44ch] text-pretty text-slate-soft">
              Fragen zur Förderung, zum Coach-Netzwerk oder zur Zusammenarbeit? Schreib uns –
              wir melden uns persönlich.
            </p>
            <div className="mt-8 space-y-3 text-sm">
              <p className="flex items-center gap-3">
                <span className="size-2 shrink-0 rounded-full bg-leaf" />
                <EmailLink className="transition-colors hover:text-brand" />
              </p>
              <p className="flex items-center gap-3">
                <span className="size-2 shrink-0 rounded-full bg-slate-soft" />
                Uelzener Str. 4, 21406 Melbeck
              </p>
              <p className="flex items-center gap-3">
                <span className="size-2 shrink-0 rounded-full bg-brand" />
                Spendenkonto: Beate Hauk, IBAN DE20 1101 0101 5288 1000 51
              </p>
              <p className="pl-5 text-xs text-slate-soft">Gemeinnützigkeit beantragt (Stand: Dezember 2026)</p>
            </div>
          </div>
          <img
            src={kontaktImage}
            alt="Zwei Hände liegen ruhig auf einem Holztisch"
            loading="lazy"
            width={1088}
            height={1088}
            className="aspect-square w-full rounded-2xl object-cover outline-1 -outline-offset-1 outline-black/5"
          />
        </div>
      </section>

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
            {" · "}
            <Link to="/login" className="underline decoration-mist/40 underline-offset-2 transition-colors hover:text-mist">
              Vorstand
            </Link>
          </p>
          <EmailLink className="text-xs text-mist underline decoration-mist/40 underline-offset-2 transition-colors hover:text-mist" betreff="Anfrage Vereinsdokumente">
            Satzung & Vereinsdokumente auf Anfrage
          </EmailLink>
        </div>
      </footer>
    </div>
  );
}
