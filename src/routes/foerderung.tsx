import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { sendeAufnahmeBenachrichtigung } from "@/lib/aufnahme-benachrichtigung.functions";
import { FormularHeader, Feld, inputKlasse } from "@/components/formular-teile";
import { neuesAktenzeichen } from "@/lib/zuschuss";
import { ladeNachweisHoch } from "@/lib/nachweis-upload.functions";

const TITEL = "Förderantrag – Wirbelwind";
const BESCHREIBUNG =
  "Beantrage einen Zuschuss von Wirbelwind zu Coaching oder Reflexintegration für dein Kind.";

export const Route = createFileRoute("/foerderung")({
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
  component: Foerderung,
});

const schema = z.object({
  antragsteller: z.enum(["familie", "coach"]),
  einverstaendnis: z.boolean(),
  kontakt_name: z.string().trim().min(1, "Bitte gib deinen Namen an.").max(200),
  email: z.string().trim().email("Bitte gib eine gültige E-Mail-Adresse an.").max(255),
  telefon: z.string().trim().max(30),
  plz: z.string().trim().regex(/^\d{5}$/, "Bitte gib eine fünfstellige PLZ an."),
  ort: z.string().trim().min(1, "Bitte gib deinen Ort an.").max(100),
  kind_vorname: z.string().trim().min(1, "Bitte gib den Vornamen an.").max(100),
  kind_alter: z.string().trim().regex(/^$|^\d{1,2}$/, "Bitte gib das Alter als Zahl an."),
  anliegen: z.string().trim().min(10, "Bitte beschreibe das Anliegen in ein paar Sätzen.").max(3000),
  wunsch_coach: z.string().trim().max(300),
  datenschutz: z.literal(true, { errorMap: () => ({ message: "Bitte stimme der Datenschutzerklärung zu." }) }),
});

type Form = Omit<z.infer<typeof schema>, "datenschutz"> & { datenschutz: boolean };
const START: Form = {
  antragsteller: "familie", einverstaendnis: false,
  kontakt_name: "", email: "", telefon: "", plz: "", ort: "", kind_vorname: "",
  kind_alter: "", anliegen: "", wunsch_coach: "", datenschutz: false,
};

function Foerderung() {
  const [form, setForm] = useState<Form>(START);
  const [datei, setDatei] = useState<File | null>(null);
  const [fehler, setFehler] = useState<Partial<Record<keyof Form | "datei", string>>>({});
  const [sendet, setSendet] = useState(false);
  const [allgFehler, setAllgFehler] = useState("");
  const [aktenzeichen, setAktenzeichen] = useState("");

  const mitCoach = form.antragsteller === "coach";

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    // Honeypot: Das Feld „website“ ist für Menschen unsichtbar. Ist es ausgefüllt, war es ein Bot – still verwerfen.
    if (new FormData(e.currentTarget as HTMLFormElement).get("website")) {
      return;
    }
    setAllgFehler("");
    const r = schema.safeParse(form);
    const neu: Partial<Record<keyof Form | "datei", string>> = {};
    if (!r.success) for (const i of r.error.issues) neu[i.path[0] as keyof Form] ??= i.message;
    if (!datei) neu.datei = "Bitte lade einen Nachweis hoch.";
    else if (datei.size > 10 * 1024 * 1024) neu.datei = "Die Datei darf höchstens 10 MB groß sein.";
    if (mitCoach && !form.wunsch_coach.trim()) neu.wunsch_coach = "Bitte gib den Namen des Coaches an.";
    if (mitCoach && !form.einverstaendnis) neu.einverstaendnis = "Bitte bestätige das Einverständnis der Familie.";
    setFehler(neu);
    if (!r.success || Object.keys(neu).length > 0 || !datei) return;

    setSendet(true);
    // Wer den Antrag stellt, steht im Coach-Feld – so sieht es der Vorstand in Liste und Mail.
    const coach = mitCoach ? `Antrag gemeinsam mit Coach: ${r.data.wunsch_coach}`.slice(0, 300) : r.data.wunsch_coach;
    try {
      const endung = (datei.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
      const puffer = new Uint8Array(await datei.arrayBuffer());
      let bin = "";
      for (let i = 0; i < puffer.length; i += 0x8000) bin += String.fromCharCode(...puffer.subarray(i, i + 0x8000));
      const { pfad } = await ladeNachweisHoch({ data: { endung, typ: datei.type, daten: btoa(bin) } });

      let az = "";
      for (let versuch = 0; versuch < 3; versuch++) {
        az = neuesAktenzeichen();
        const { error } = await supabase.from("foerderantraege").insert({
          aktenzeichen: az,
          kontakt_name: r.data.kontakt_name,
          email: r.data.email,
          telefon: r.data.telefon || null,
          plz: r.data.plz,
          ort: r.data.ort,
          kind_vorname: r.data.kind_vorname,
          kind_alter: r.data.kind_alter ? Number(r.data.kind_alter) : null,
          anliegen: r.data.anliegen,
          wunsch_coach: coach || null,
          nachweis_pfad: pfad,
          datenschutz: true,
        });
        if (!error) break;
        if (error.code !== "23505" || versuch === 2) throw error;
      }

      try {
        await sendeAufnahmeBenachrichtigung({
          data: {
            betreff: `Neuer Förderantrag ${az}`,
            absenderName: r.data.kontakt_name,
            absenderEmail: r.data.email,
            einleitung: "Ein neuer Förderantrag ist über die Website eingegangen. Details und Nachweis findest du im Dashboard.",
            felder: [
              { label: "Aktenzeichen", wert: az },
              { label: "Kontakt", wert: r.data.kontakt_name },
              { label: "E-Mail", wert: r.data.email },
              { label: "Ort", wert: `${r.data.plz} ${r.data.ort}` },
              { label: "Kind", wert: `${r.data.kind_vorname}${r.data.kind_alter ? `, ${r.data.kind_alter} Jahre` : ""}` },
              { label: "Coach", wert: coach },
            ],
          },
        });
      } catch (mailFehler) {
        console.error("Benachrichtigung fehlgeschlagen", mailFehler);
      }
      setAktenzeichen(az);
    } catch (err) {
      console.error(err);
      setAllgFehler("Das hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns eine E-Mail.");
    } finally {
      setSendet(false);
    }
  }

  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased">
      <FormularHeader />
      <main className="mx-auto max-w-2xl px-6 pb-24 pt-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-leaf-deep">Förderantrag</p>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight md:text-5xl">
          Zuschuss für ein Coaching beantragen
        </h1>
        <p className="mt-4 text-pretty text-slate-soft">
          Wirbelwind übernimmt 60 % der Coachingkosten direkt beim Coach. Du zahlst nur noch den Eigenanteil von 40 %.
          Alle Angaben behandeln wir vertraulich.
        </p>
        <p className="mt-3 text-xs text-slate-soft">Förderung, sofern Fördermittel vorhanden sind.</p>

        {aktenzeichen ? (
          <div className="mt-12 rounded-3xl bg-leaf/10 p-8 ring-1 ring-leaf/30">
            <h2 className="font-display text-2xl font-medium">Danke, dein Antrag ist da.</h2>
            <p className="mt-3 text-slate-soft">Dein Aktenzeichen:</p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-wider text-brand-deep">{aktenzeichen}</p>
            <p className="mt-4 text-pretty text-slate-soft">
              Bitte notiere es dir. Wir prüfen deinen Antrag und melden uns per E-Mail. Nach der Bewilligung gibst du das
              Aktenzeichen deinem Coach – er rechnet dann den Zuschuss direkt mit dem Verein ab.
            </p>
            <Link to="/" className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 font-semibold text-mist hover:bg-brand-deep">
              Zur Startseite
            </Link>
          </div>
        ) : (
          <form onSubmit={absenden} noValidate className="mt-10 space-y-6">
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <fieldset>
              <legend className="text-sm font-semibold">Wer stellt den Antrag?</legend>
              <div className="mt-2 space-y-2 text-sm">
                {([
                  ["familie", "Ich stelle den Antrag als Familie"],
                  ["coach", "Ich stelle ihn als Coach gemeinsam mit der Familie"],
                ] as const).map(([wert, text]) => (
                  <label key={wert} className="flex items-start gap-3">
                    <input type="radio" name="antragsteller" className="mt-1 size-4 shrink-0 accent-brand" checked={form.antragsteller === wert} onChange={() => set("antragsteller", wert)} />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Feld id="kontakt_name" label={mitCoach ? "Name der Kontaktperson in der Familie" : "Dein Name"} pflicht fehler={fehler.kontakt_name}>
              <input id="kontakt_name" className={inputKlasse} value={form.kontakt_name} onChange={(e) => set("kontakt_name", e.target.value)} />
            </Feld>
            <div className="grid gap-6 md:grid-cols-2">
              <Feld id="email" label={mitCoach ? "E-Mail der Familie" : "E-Mail"} pflicht fehler={fehler.email}>
                <input id="email" type="email" className={inputKlasse} value={form.email} onChange={(e) => set("email", e.target.value)} />
              </Feld>
              <Feld id="telefon" label="Telefon" fehler={fehler.telefon}>
                <input id="telefon" className={inputKlasse} value={form.telefon} onChange={(e) => set("telefon", e.target.value)} />
              </Feld>
            </div>
            <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
              <Feld id="plz" label="PLZ" pflicht fehler={fehler.plz}>
                <input id="plz" inputMode="numeric" className={inputKlasse} value={form.plz} onChange={(e) => set("plz", e.target.value)} />
              </Feld>
              <Feld id="ort" label="Ort" pflicht fehler={fehler.ort}>
                <input id="ort" className={inputKlasse} value={form.ort} onChange={(e) => set("ort", e.target.value)} />
              </Feld>
            </div>
            <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
              <Feld id="kind_vorname" label="Vorname des Kindes / der:des Jugendlichen" pflicht fehler={fehler.kind_vorname}>
                <input id="kind_vorname" className={inputKlasse} value={form.kind_vorname} onChange={(e) => set("kind_vorname", e.target.value)} />
              </Feld>
              <Feld id="kind_alter" label="Alter" fehler={fehler.kind_alter}>
                <input id="kind_alter" inputMode="numeric" className={inputKlasse} value={form.kind_alter} onChange={(e) => set("kind_alter", e.target.value)} />
              </Feld>
            </div>
            <Feld id="anliegen" label="Worum geht es?" pflicht fehler={fehler.anliegen}>
              <textarea id="anliegen" rows={5} className={inputKlasse} value={form.anliegen} onChange={(e) => set("anliegen", e.target.value)} />
            </Feld>
            <Feld id="wunsch_coach" label={mitCoach ? "Dein Name (Coach)" : "Welcher Coach?"} pflicht={mitCoach} fehler={fehler.wunsch_coach}>
              <input id="wunsch_coach" className={inputKlasse} value={form.wunsch_coach} onChange={(e) => set("wunsch_coach", e.target.value)} />
              {!mitCoach && (
                <p className="mt-2 text-xs text-slate-soft">
                  Noch keinen? Schau gern in unser{" "}
                  <Link to="/coaches" className="font-semibold text-brand-deep underline underline-offset-2">Coach-Netzwerk</Link>.
                </p>
              )}
            </Feld>
            <Feld id="datei" label="Nachweis (z. B. Wohngeld- oder Bürgergeld-/Grundsicherungsbescheid)" pflicht fehler={fehler.datei} hinweis="PDF oder Foto, höchstens 10 MB. Nur der Vorstand sieht diese Datei.">
              <input id="datei" type="file" accept=".pdf,image/*" className={inputKlasse} onChange={(e) => setDatei(e.target.files?.[0] ?? null)} />
            </Feld>
            {mitCoach && (
              <div>
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-1 size-4 shrink-0 accent-brand" checked={form.einverstaendnis} onChange={(e) => set("einverstaendnis", e.target.checked)} />
                  <span>Die Familie ist mit diesem Antrag und der Speicherung ihrer Angaben einverstanden.</span>
                </label>
                {fehler.einverstaendnis && <p className="mt-1 text-xs text-brand-deep">{fehler.einverstaendnis}</p>}
              </div>
            )}
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 size-4 accent-brand" checked={form.datenschutz} onChange={(e) => set("datenschutz", e.target.checked)} />
              <span>
                Ich stimme zu, dass meine Angaben zur Bearbeitung des Antrags gespeichert werden.{" "}
                <Link to="/datenschutz" className="font-semibold text-brand-deep underline underline-offset-2">Datenschutzerklärung</Link>
              </span>
            </label>
            {fehler.datenschutz && <p className="text-xs text-brand-deep">{fehler.datenschutz}</p>}
            {allgFehler && <p className="rounded-xl bg-brand/10 p-4 text-sm text-brand-deep">{allgFehler}</p>}
            <button type="submit" disabled={sendet} className="rounded-full bg-brand px-6 py-3 font-semibold text-mist transition-colors hover:bg-brand-deep disabled:opacity-60">
              {sendet ? "Wird gesendet …" : "Antrag absenden"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
