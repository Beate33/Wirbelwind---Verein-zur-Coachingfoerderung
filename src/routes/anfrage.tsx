import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { sendeAnfrageBenachrichtigung } from "@/lib/anfrage-benachrichtigung.functions";
import logoUrl from "@/assets/logo-wirbelwind.png";
import { EmailLink } from "@/components/email-link";

const LOGO = logoUrl;

const TITEL = "Coaching-Anfrage – Wirbelwind";
const BESCHREIBUNG =
  "Reiche dein Coaching-Anliegen vertraulich ein – wir melden uns persönlich bei dir und prüfen einen Zuschuss von 60 %.";

export const Route = createFileRoute("/anfrage")({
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
  component: Anfrage,
});

const anfrageSchema = z.object({
  anliegen_fuer: z.enum(["kind", "jugendlicher", "erwachsener"]),
  name: z
    .string()
    .trim()
    .min(1, "Bitte gib deinen Namen an.")
    .max(100, "Der Name darf höchstens 100 Zeichen lang sein."),
  email: z
    .string()
    .trim()
    .email("Bitte gib eine gültige E-Mail-Adresse an.")
    .max(255, "Die E-Mail-Adresse darf höchstens 255 Zeichen lang sein."),
  telefon: z
    .string()
    .trim()
    .max(30, "Die Telefonnummer darf höchstens 30 Zeichen lang sein.")
    .optional()
    .or(z.literal("")),
  thema: z.enum(["coaching", "reflexintegration", "beides", "unsicher"]),
  nachricht: z
    .string()
    .trim()
    .min(20, "Bitte beschreibe dein Anliegen in mindestens 20 Zeichen.")
    .max(2000, "Die Nachricht darf höchstens 2000 Zeichen lang sein."),
  datenschutz: z
    .boolean()
    .refine((v) => v === true, "Bitte bestätige den Datenschutz-Hinweis."),
});

interface FormState {
  anliegen_fuer: "kind" | "jugendlicher" | "erwachsener";
  name: string;
  email: string;
  telefon: string;
  thema: "coaching" | "reflexintegration" | "beides" | "unsicher";
  nachricht: string;
  datenschutz: boolean;
}

type FormFehler = Partial<Record<string, string>>;

const FUER_WEN: { wert: FormState["anliegen_fuer"]; label: string }[] = [
  { wert: "kind", label: "Für ein Kind" },
  { wert: "jugendlicher", label: "Für eine*n Jugendliche*n" },
  { wert: "erwachsener", label: "Für mich selbst" },
];

const THEMEN: { wert: FormState["thema"]; label: string }[] = [
  { wert: "coaching", label: "Coaching" },
  { wert: "reflexintegration", label: "Reflexintegration" },
  { wert: "beides", label: "Beides" },
  { wert: "unsicher", label: "Ich bin unsicher" },
];

const inputKlasse =
  "w-full rounded-xl border-0 bg-mist px-4 py-3 text-sm ring-1 ring-slate-ink/15 transition-shadow placeholder:text-slate-soft/60 focus:ring-2 focus:ring-brand focus:outline-none";

function Anfrage() {
  const [form, setForm] = useState<FormState>({
    anliegen_fuer: "kind",
    name: "",
    email: "",
    telefon: "",
    thema: "unsicher",
    nachricht: "",
    datenschutz: false,
  });
  const [fehler, setFehler] = useState<FormFehler>({});
  const [sendet, setSendet] = useState(false);
  const [gesendet, setGesendet] = useState(false);

  function setze<K extends keyof FormState>(feld: K, wert: FormState[K]) {
    setForm((f) => ({ ...f, [feld]: wert }));
    setFehler((f) => {
      const neu = { ...f };
      delete neu[feld];
      return neu;
    });
  }

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    // Honeypot: Das Feld „website“ ist für Menschen unsichtbar. Ist es ausgefüllt, war es ein Bot – still verwerfen.
    if (new FormData(e.currentTarget as HTMLFormElement).get("website")) {
      setGesendet(true);
      return;
    }
    const ergebnis = anfrageSchema.safeParse(form);
    if (!ergebnis.success) {
      const feldFehler: FormFehler = {};
      for (const issue of ergebnis.error.issues) {
        const feld = String(issue.path[0]);
        if (!feldFehler[feld]) feldFehler[feld] = issue.message;
      }
      setFehler(feldFehler);
      return;
    }

    setSendet(true);
    try {
      const { error } = await supabase.from("coaching_anfragen").insert({
        anliegen_fuer: ergebnis.data.anliegen_fuer,
        name: ergebnis.data.name,
        email: ergebnis.data.email,
        telefon: ergebnis.data.telefon || null,
        thema: ergebnis.data.thema,
        nachricht: ergebnis.data.nachricht,
        datenschutz: true,
      });
      if (error) throw error;
      try {
        await sendeAnfrageBenachrichtigung({
          data: {
            anliegen_fuer: ergebnis.data.anliegen_fuer,
            name: ergebnis.data.name,
            email: ergebnis.data.email,
            telefon: ergebnis.data.telefon || "",
            thema: ergebnis.data.thema,
            nachricht: ergebnis.data.nachricht,
          },
        });
      } catch (mailFehler) {
        // Die Anfrage ist sicher gespeichert – ein Mail-Fehler soll die
        // Bestätigung für die Familie nicht verhindern.
        console.error("Benachrichtigungs-Mail fehlgeschlagen:", mailFehler);
      }
      setGesendet(true);
    } catch {
      setFehler({
        allgemein:
          "Deine Anfrage konnte leider nicht gesendet werden. Bitte versuch es erneut.",
      });
    } finally {
      setSendet(false);
    }
  }

  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased selection:bg-brand/20">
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

      <main className="relative overflow-hidden">
        <div
          className="drift-1 absolute -top-10 -left-10 size-72 rounded-full bg-brand/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="drift-2 absolute top-64 right-0 size-80 rounded-full bg-leaf/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-3xl px-6 pt-8 pb-24 md:pt-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-mist-deep px-4 py-1.5 text-xs font-semibold tracking-[0.15em] text-brand-deep uppercase">
            Vertrauliche Anfrage
          </span>
          <h1 className="mt-6 max-w-[22ch] text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            Erzähl uns von deinem Anliegen.
          </h1>
          <p className="mt-5 max-w-[52ch] text-pretty text-slate-soft">
            Ob für dein Kind, eine*n Jugendliche*n oder dich selbst: Schilder uns kurz, worum
            es geht. Wir melden uns persönlich bei dir und prüfen gemeinsam, ob eine Förderung
            möglich ist. Bei bewilligter Förderung übernimmt der Verein fest 60&nbsp;% der Kosten
            für Coaching oder Reflexintegration; dein Eigenanteil beträgt 40&nbsp;%.
          </p>

          {gesendet ? (
            <div className="mt-12 rounded-3xl bg-leaf/10 p-8 ring-1 ring-leaf/30 md:p-10">
              <div className="grid size-14 place-items-center rounded-2xl bg-leaf/15 font-display text-2xl font-semibold text-leaf-deep">
                ✓
              </div>
              <h2 className="mt-6 font-display text-2xl font-medium tracking-tight">
                Vielen Dank für deine Anfrage.
              </h2>
              <p className="mt-3 text-pretty text-slate-soft">
                Wir haben deine Nachricht erhalten und melden uns so bald wie möglich persönlich
                bei dir. Bitte hab ein wenig Geduld – wir kümmern uns um jede Anfrage
                individuell.
              </p>
              <p className="mt-4 text-sm text-slate-soft">
                Du möchtest lieber direkt schreiben? Erreichbar sind wir unter{" "}
                <EmailLink className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand" />
                .
              </p>
              <Link
                to="/"
                className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 font-semibold text-mist transition-colors hover:bg-brand-deep"
              >
                Zur Startseite
              </Link>
            </div>
          ) : (
            <form onSubmit={absenden} noValidate className="mt-12 space-y-8">
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <fieldset>
                <legend className="text-sm font-semibold">Wen betrifft dein Anliegen?</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {FUER_WEN.map((option) => (
                    <label
                      key={option.wert}
                      className={`flex cursor-pointer items-center justify-center rounded-2xl px-4 py-3.5 text-center text-sm font-semibold ring-1 transition-all ${
                        form.anliegen_fuer === option.wert
                          ? "bg-brand text-mist ring-brand"
                          : "bg-mist/70 ring-slate-ink/15 hover:ring-slate-ink/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="anliegen_fuer"
                        value={option.wert}
                        checked={form.anliegen_fuer === option.wert}
                        onChange={() => setze("anliegen_fuer", option.wert)}
                        className="sr-only"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="text-sm font-semibold">
                    Dein Name <span className="text-brand">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setze("name", e.target.value)}
                    maxLength={100}
                    placeholder="Vor- und Nachname"
                    className={`mt-2 ${inputKlasse}`}
                    aria-invalid={!!fehler["name"]}
                  />
                  {fehler["name"] && (
                    <p className="mt-2 text-xs text-brand-deep">{fehler["name"]}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-semibold">
                    E-Mail-Adresse <span className="text-brand">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setze("email", e.target.value)}
                    maxLength={255}
                    placeholder="name@beispiel.de"
                    className={`mt-2 ${inputKlasse}`}
                    aria-invalid={!!fehler["email"]}
                  />
                  {fehler["email"] && (
                    <p className="mt-2 text-xs text-brand-deep">{fehler["email"]}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="telefon" className="text-sm font-semibold">
                    Telefonnummer <span className="font-normal text-slate-soft">(optional)</span>
                  </label>
                  <input
                    id="telefon"
                    type="tel"
                    value={form.telefon}
                    onChange={(e) => setze("telefon", e.target.value)}
                    maxLength={30}
                    placeholder="Für einen schnelleren Rückruf"
                    className={`mt-2 ${inputKlasse}`}
                    aria-invalid={!!fehler["telefon"]}
                  />
                  {fehler["telefon"] && (
                    <p className="mt-2 text-xs text-brand-deep">{fehler["telefon"]}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="thema" className="text-sm font-semibold">
                    Worum geht es? <span className="text-brand">*</span>
                  </label>
                  <select
                    id="thema"
                    value={form.thema}
                    onChange={(e) => setze("thema", e.target.value as FormState["thema"])}
                    className={`mt-2 ${inputKlasse}`}
                  >
                    {THEMEN.map((t) => (
                      <option key={t.wert} value={t.wert}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="nachricht" className="text-sm font-semibold">
                  Dein Anliegen <span className="text-brand">*</span>
                </label>
                <textarea
                  id="nachricht"
                  value={form.nachricht}
                  onChange={(e) => setze("nachricht", e.target.value)}
                  maxLength={2000}
                  rows={6}
                  placeholder="Beschreibe kurz, was dich oder dein Kind gerade belastet – zum Beispiel Ängste, Schulprobleme oder innere Unruhe."
                  className={`mt-2 resize-y ${inputKlasse}`}
                  aria-invalid={!!fehler["nachricht"]}
                />
                <div className="mt-2 flex items-baseline justify-between gap-4">
                  {fehler["nachricht"] ? (
                    <p className="text-xs text-brand-deep">{fehler["nachricht"]}</p>
                  ) : (
                    <span />
                  )}
                  <p className="shrink-0 text-xs text-slate-soft">
                    {form.nachricht.length} / 2000
                  </p>
                </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={form.datenschutz}
                    onChange={(e) => setze("datenschutz", e.target.checked)}
                    className="mt-1 size-4 shrink-0 accent-brand"
                    aria-invalid={!!fehler["datenschutz"]}
                  />
                  <span className="text-sm text-slate-soft">
                    Ich bin damit einverstanden, dass meine Angaben gespeichert und zur
                    Bearbeitung meiner Anfrage verwendet werden. Die Daten werden vertraulich
                    behandelt und nicht an Dritte weitergegeben. Details findest du in unserer{" "}
                    <Link to="/datenschutz" className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2">
                      Datenschutzerklärung
                    </Link>
                    .{" "}
                    <span className="text-brand">*</span>
                  </span>
                </label>
                {fehler["datenschutz"] && (
                  <p className="mt-2 text-xs text-brand-deep">{fehler["datenschutz"]}</p>
                )}
              </div>

              {fehler["allgemein"] && (
                <p className="rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand-deep">
                  {fehler["allgemein"]}
                </p>
              )}

              <button
                type="submit"
                disabled={sendet}
                className="w-full rounded-full bg-brand px-6 py-4 font-semibold text-mist transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {sendet ? "Wird gesendet …" : "Anfrage vertraulich einreichen"}
              </button>
            </form>
          )}

          <div className="mt-10 space-y-2">
            <p className="text-xs text-pretty text-slate-soft">
              Deine Anfrage ist unverbindlich. Bei bewilligter Förderung beträgt der Zuschuss
              fest 60&nbsp;% der Kosten; dein Eigenanteil beträgt 40&nbsp;%.
            </p>
            <p className="text-xs text-pretty text-slate-soft">
              Lieber persönlich fragen, bevor du das Formular ausfüllst? Schreib uns jederzeit an{" "}
              <EmailLink className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand" />{" "}
              – wir melden uns bei dir.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
