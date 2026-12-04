import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Danke, Feld, FormularHeader, inputKlasse } from "@/components/formular-teile";
import { reicheMitgliedsantragEin } from "@/lib/aufnahme-benachrichtigung.functions";
import { ladeNachweisHoch } from "@/lib/nachweis-upload.functions";
import { VereinsLesefassung } from "@/components/vereins-lesefassung";

const TITEL = "Mitglied werden – Wirbelwind";
const BESCHREIBUNG =
  "Stelle deinen Mitgliedsantrag für Wirbelwind online. Eine Coach-Qualifikation und der Eintrag auf der Wirbelwind-Karte sind freiwillig.";

export const Route = createFileRoute("/mitglied-werden")({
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
  component: MitgliedWerden,
});

const schema = z
  .object({
    vorname: z.string().trim().min(1, "Bitte gib deinen Vornamen an.").max(100),
    nachname: z.string().trim().min(1, "Bitte gib deinen Nachnamen an.").max(100),
    email: z.string().trim().email("Bitte gib eine gültige E-Mail-Adresse an.").max(255),
    telefon: z.string().trim().max(30, "Die Telefonnummer ist zu lang."),
    strasse: z.string().trim().min(1, "Bitte gib deine Anschrift an.").max(200),
    plz: z.string().trim().regex(/^\d{5}$/, "Bitte gib eine fünfstellige PLZ an."),
    ort: z.string().trim().min(1, "Bitte gib deinen Ort an.").max(100),
    beitrag: z
      .string()
      .trim()
      .min(1, "Bitte lege deinen Jahresbeitrag fest.")
      .refine((v) => Number(v.replace(",", ".")) >= 36, "Der Jahresbeitrag beträgt mindestens 36 €."),
    satzung: z.literal(true, { errorMap: () => ({ message: "Bitte erkenne Satzung und Beitragsordnung an." }) }),
    mitgliedschaft: z.enum(["mitglied", "trainer"], { errorMap: () => ({ message: "Bitte wähle aus, wie du Mitglied werden möchtest." }) }),
    ipe: z.boolean(),
    rit: z.boolean(),
    nachweis: z.string().trim().max(1000, "Die Angabe darf höchstens 1000 Zeichen lang sein."),
    karte: z.enum(["ja", "nein"]),
    karteName: z.boolean(),
    karteOrt: z.boolean(),
    karteQualifikation: z.boolean(),
    karteWebsite: z.boolean(),
    website: z.string().trim().max(300, "Die Website-Adresse ist zu lang."),
    datenschutz: z.literal(true, { errorMap: () => ({ message: "Bitte bestätige die Datenschutzhinweise." }) }),
    erklaerungOrt: z.string().trim().min(1, "Bitte gib den Ort an.").max(100),
    datum: z.string().min(1, "Bitte gib das Datum an."),
    unterschrift: z.string().trim().min(1, "Bitte gib deinen vollständigen Namen ein.").max(200),
  })
  .superRefine((data, ctx) => {
    if (data.mitgliedschaft === "trainer" && data.karte === "ja" && (!data.karteName || !data.karteOrt)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["karte"], message: "Für die Karte müssen Name und Ort freigegeben sein." });
    }
    if (data.mitgliedschaft === "trainer" && data.karte === "ja" && data.karteWebsite && !data.website) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["website"], message: "Bitte gib deine Website an oder entferne die Freigabe." });
    }
  });

type Form = Omit<z.infer<typeof schema>, "satzung" | "datenschutz" | "mitgliedschaft"> & { satzung: boolean; datenschutz: boolean; mitgliedschaft: "" | "mitglied" | "trainer" };
type Fehler = Partial<Record<keyof Form | "allgemein", string | undefined>>;

const START: Form = {
  vorname: "", nachname: "", email: "", telefon: "", strasse: "", plz: "", ort: "",
  beitrag: "36", satzung: false, mitgliedschaft: "", ipe: false, rit: false, nachweis: "", karte: "nein",
  karteName: true, karteOrt: true, karteQualifikation: true, karteWebsite: false,
  website: "", datenschutz: false, erklaerungOrt: "", datum: "", unterschrift: "",
};

function MitgliedWerden() {
  const [form, setForm] = useState<Form>(START);
  const [fehler, setFehler] = useState<Fehler>({});
  const [sendet, setSendet] = useState(false);
  const [gesendet, setGesendet] = useState(false);
  const dateiInput = useRef<HTMLInputElement>(null);
  const [nachweisDatei, setNachweisDatei] = useState("");
  const [nachweisPfad, setNachweisPfad] = useState("");
  const [nachweisLaedt, setNachweisLaedt] = useState(false);
  const [nachweisFehler, setNachweisFehler] = useState("");

  async function dateiGewaehlt(event: React.ChangeEvent<HTMLInputElement>) {
    const datei = event.target.files?.[0];
    if (!datei) return;
    setNachweisFehler("");
    const endung = (datei.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!["pdf", "jpg", "jpeg", "png", "webp", "heic"].includes(endung)) {
      setNachweisFehler("Bitte lade eine PDF- oder Bilddatei hoch (PDF, JPG, PNG, WebP, HEIC).");
      event.target.value = "";
      return;
    }
    if (datei.size > 10 * 1024 * 1024) {
      setNachweisFehler("Die Datei darf höchstens 10 MB groß sein.");
      event.target.value = "";
      return;
    }
    setNachweisLaedt(true);
    try {
      const puffer = new Uint8Array(await datei.arrayBuffer());
      let bin = "";
      for (let i = 0; i < puffer.length; i += 0x8000) bin += String.fromCharCode(...puffer.subarray(i, i + 0x8000));
      const { pfad } = await ladeNachweisHoch({ data: { endung, typ: datei.type, daten: btoa(bin) } });
      setNachweisPfad(pfad);
      setNachweisDatei(datei.name);
    } catch {
      setNachweisFehler("Der Upload ist leider fehlgeschlagen. Bitte versuch es erneut.");
      setNachweisPfad("");
      setNachweisDatei("");
    } finally {
      setNachweisLaedt(false);
    }
  }

  function dateiEntfernen() {
    setNachweisPfad("");
    setNachweisDatei("");
    setNachweisFehler("");
    if (dateiInput.current) dateiInput.current.value = "";
  }

  function setze<K extends keyof Form>(feld: K, wert: Form[K]) {
    setForm((alt) => ({ ...alt, [feld]: wert }));
    setFehler((alt) => ({ ...alt, [feld]: undefined, allgemein: undefined }));
  }

  async function absenden(event: React.FormEvent) {
    event.preventDefault();
    // Honeypot: Das Feld „website“ ist für Menschen unsichtbar. Ist es ausgefüllt, war es ein Bot – still verwerfen.
    if (new FormData(event.currentTarget as HTMLFormElement).get("website")) {
      setGesendet(true);
      return;
    }
    const ergebnis = schema.safeParse(form);
    if (!ergebnis.success) {
      const neueFehler: Fehler = {};
      for (const issue of ergebnis.error.issues) {
        const feld = issue.path[0] as keyof Form;
        if (!neueFehler[feld]) neueFehler[feld] = issue.message;
      }
      setFehler(neueFehler);
      document.getElementById(String(ergebnis.error.issues[0]?.path[0]))?.focus();
      return;
    }

    setSendet(true);
    try {
      await reicheMitgliedsantragEin({
        data: {
          vorname: ergebnis.data.vorname,
          nachname: ergebnis.data.nachname,
          email: ergebnis.data.email,
          telefon: ergebnis.data.telefon,
          strasse: ergebnis.data.strasse,
          plz: ergebnis.data.plz,
          ort: ergebnis.data.ort,
          beitrag_jaehrlich: Number(ergebnis.data.beitrag.replace(",", ".")),
          satzung_akzeptiert: true,
          trainer_eintrag_gewuenscht: ergebnis.data.mitgliedschaft === "trainer",
          qualifikation_ipe: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.ipe,
          qualifikation_rit: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.rit,
          qualifikation_nachweis: ergebnis.data.mitgliedschaft === "trainer" ? ergebnis.data.nachweis : "",
          nachweis_pfad: ergebnis.data.mitgliedschaft === "trainer" ? nachweisPfad : "",
          karte_sichtbar: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.karte === "ja",
          karte_name: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.karte === "ja" && ergebnis.data.karteName,
          karte_ort: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.karte === "ja" && ergebnis.data.karteOrt,
          karte_qualifikation: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.karte === "ja" && ergebnis.data.karteQualifikation,
          karte_website: ergebnis.data.mitgliedschaft === "trainer" && ergebnis.data.karte === "ja" && ergebnis.data.karteWebsite,
          website: ergebnis.data.mitgliedschaft === "trainer" ? ergebnis.data.website : "",
          datenschutz: true,
          erklaerung_ort: ergebnis.data.erklaerungOrt,
          erklaerung_datum: ergebnis.data.datum,
          unterschrift_name: ergebnis.data.unterschrift,
        },
      });
      setGesendet(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFehler({ allgemein: "Dein Antrag konnte leider nicht übermittelt werden. Bitte versuch es erneut oder schreib uns eine E-Mail." });
    } finally {
      setSendet(false);
    }
  }

  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased selection:bg-brand/20">
      <FormularHeader />
      <main className="relative overflow-hidden">
        <div className="relative mx-auto max-w-3xl px-6 pt-8 pb-24 md:pt-12">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Mitgliedsantrag</p>
          <h1 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">Werde Teil von Wirbelwind.</h1>
          <p className="mt-5 max-w-[58ch] text-pretty text-slate-soft">Du kannst einfach Mitglied werden oder dich zusätzlich als Coach oder Trainer:in für unser Netzwerk eintragen lassen. Ob du öffentlich auf der Karte sichtbar bist, entscheidest du getrennt davon.</p>

          {gesendet ? <Danke titel="Vielen Dank für deinen Mitgliedsantrag." text="Dein Antrag ist bei uns eingegangen. Der Vorstand entscheidet über die Aufnahme und meldet sich persönlich bei dir." /> : (
            <form onSubmit={absenden} noValidate className="mt-12 space-y-12">
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <FormAbschnitt nummer="01" titel="Persönliche Angaben">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Feld id="vorname" label="Vorname" pflicht fehler={fehler.vorname}><input id="vorname" autoComplete="given-name" maxLength={100} value={form.vorname} onChange={(e) => setze("vorname", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.vorname} /></Feld>
                  <Feld id="nachname" label="Nachname" pflicht fehler={fehler.nachname}><input id="nachname" autoComplete="family-name" maxLength={100} value={form.nachname} onChange={(e) => setze("nachname", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.nachname} /></Feld>
                  <Feld id="email" label="E-Mail" pflicht fehler={fehler.email}><input id="email" type="email" autoComplete="email" maxLength={255} value={form.email} onChange={(e) => setze("email", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.email} /></Feld>
                  <Feld id="telefon" label="Telefon" fehler={fehler.telefon}><input id="telefon" type="tel" autoComplete="tel" maxLength={30} value={form.telefon} onChange={(e) => setze("telefon", e.target.value)} className={inputKlasse} /></Feld>
                </div>
                <Feld id="strasse" label="Anschrift" pflicht fehler={fehler.strasse}><input id="strasse" autoComplete="street-address" maxLength={200} value={form.strasse} onChange={(e) => setze("strasse", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.strasse} /></Feld>
                <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
                  <Feld id="plz" label="PLZ" pflicht fehler={fehler.plz}><input id="plz" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={form.plz} onChange={(e) => setze("plz", e.target.value.replace(/\D/g, "").slice(0, 5))} className={inputKlasse} aria-invalid={!!fehler.plz} /></Feld>
                  <Feld id="ort" label="Ort" pflicht fehler={fehler.ort}><input id="ort" autoComplete="address-level2" maxLength={100} value={form.ort} onChange={(e) => setze("ort", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.ort} /></Feld>
                </div>
              </FormAbschnitt>

              <FormAbschnitt nummer="02" titel="Mitgliedschaft">
                <fieldset id="mitgliedschaft" tabIndex={-1} className="space-y-3">
                  <legend className="mb-3 text-sm font-semibold">Wie möchtest du Mitglied werden? <span className="text-brand">*</span></legend>
                  {[
                    { wert: "mitglied" as const, text: "Ich möchte Mitglied werden.", hinweis: "Ohne Eintrag als Coach oder Trainer:in." },
                    { wert: "trainer" as const, text: "Ich möchte Mitglied werden und mich als Coach / Trainer:in eintragen lassen.", hinweis: "Deine Qualifikation wird vom Vorstand geprüft. Über eine öffentliche Kartenanzeige entscheidest du separat." },
                  ].map((option) => (
                    <label key={option.wert} className={`flex cursor-pointer items-start gap-3 rounded-lg p-4 ring-1 transition-colors ${form.mitgliedschaft === option.wert ? "bg-leaf/10 ring-leaf-deep" : "bg-mist ring-slate-ink/15"}`}>
                      <input type="radio" name="mitgliedschaft" value={option.wert} checked={form.mitgliedschaft === option.wert} onChange={() => setze("mitgliedschaft", option.wert)} className="mt-1 size-4 shrink-0 accent-brand" />
                      <span><span className="block text-sm font-semibold">{option.text}</span><span className="mt-1 block text-sm text-slate-soft">{option.hinweis}</span></span>
                    </label>
                  ))}
                  {fehler.mitgliedschaft && <p role="alert" className="text-xs text-brand-deep">{fehler.mitgliedschaft}</p>}
                </fieldset>
                <p className="text-sm text-slate-soft">Der Mitgliedsbeitrag beträgt mindestens 36 € pro Kalenderjahr.</p>
                <Feld id="beitrag" label="Mein Jahresbeitrag" pflicht fehler={fehler.beitrag} hinweis="Mindestens 36 €"><div className="relative max-w-xs"><input id="beitrag" type="number" min={36} max={100000} step="1" value={form.beitrag} onChange={(e) => setze("beitrag", e.target.value)} className={`${inputKlasse} pr-12`} aria-invalid={!!fehler.beitrag} /><span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-slate-soft">€</span></div></Feld>
                <VereinsLesefassung />
                <Check id="satzung" checked={form.satzung} onChange={(v) => setze("satzung", v)} text="Ich erkenne die Satzung (inkl. Satzungsänderung) und die Beitragsordnung des Vereins an. Mir ist bekannt, dass ich die Originale jederzeit beim Vorstand einsehen kann." pflicht fehler={fehler.satzung} />
              </FormAbschnitt>

              {form.mitgliedschaft === "trainer" && <FormAbschnitt nummer="03" titel="Deine Qualifikation als Coach / Trainer:in" beschreibung="Bitte teile uns mit, welche Qualifikation du mitbringst. Die Anerkennung als qualifizierte:r Coach / Trainer:in erfolgt durch den Vorstand.">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Check id="ipe" checked={form.ipe} onChange={(v) => setze("ipe", v)} text="Kinder- und Jugendcoach (Nachweis nach IPE)" />
                  <Check id="rit" checked={form.rit} onChange={(v) => setze("rit", v)} text="Reflex-Integrationstrainer:in (Nachweis nach RIT)" />
                </div>
                {(form.ipe || form.rit) && <Feld id="nachweis" label="Nachweis der Qualifikation" hinweis="Beschreibe kurz deinen Abschluss oder wie du den Nachweis einreichen möchtest." fehler={fehler.nachweis}><textarea id="nachweis" rows={3} maxLength={1000} value={form.nachweis} onChange={(e) => setze("nachweis", e.target.value)} className={`${inputKlasse} resize-y`} /></Feld>}
                <div>
                  <p className="text-sm font-semibold">Nachweis als Datei hochladen <span className="font-normal text-slate-soft">(optional)</span></p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <input ref={dateiInput} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic" onChange={dateiGewaehlt} className="sr-only" aria-label="Nachweis-Datei auswählen" />
                    <Button type="button" variant="outline" disabled={nachweisLaedt} onClick={() => dateiInput.current?.click()} className="rounded-full ring-1 ring-slate-ink/15 shadow-none hover:ring-slate-ink/40">
                      {nachweisLaedt ? "Wird hochgeladen …" : nachweisDatei ? "Andere Datei wählen" : "Datei auswählen"}
                    </Button>
                    {nachweisDatei && !nachweisLaedt && (
                      <span className="flex items-center gap-2 text-sm text-slate-soft">
                        <span className="font-semibold text-leaf-deep">✓</span>
                        <span className="max-w-56 truncate">{nachweisDatei}</span>
                        <button type="button" onClick={dateiEntfernen} className="text-xs font-semibold text-brand-deep underline underline-offset-2">Entfernen</button>
                      </span>
                    )}
                  </div>
                  {nachweisFehler ? (
                    <p role="alert" className="mt-2 text-xs text-brand-deep">{nachweisFehler}</p>
                  ) : (
                    <p className="mt-2 text-xs text-slate-soft">PDF oder Bild (JPG, PNG, WebP, HEIC), höchstens 10 MB. Die Datei ist nur für den Vorstand sichtbar.</p>
                  )}
                </div>
              </FormAbschnitt>}

              {form.mitgliedschaft === "trainer" && <FormAbschnitt nummer="04" titel="Öffentliche Sichtbarkeit auf der Wirbelwind-Karte" beschreibung="Dein Wunsch nach einem Eintrag im Coach-/Trainer:innen-Netzwerk bedeutet noch keine öffentliche Veröffentlichung. Ob du zusätzlich auf der Karte sichtbar sein möchtest, entscheidest du hier freiwillig.">
                <div id="karte" className="grid gap-3 sm:grid-cols-2" tabIndex={-1}>
                  {[{ wert: "ja" as const, text: "Ja, ich möchte erscheinen" }, { wert: "nein" as const, text: "Nein, nicht veröffentlichen" }].map((option) => <label key={option.wert} className={`cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold ring-1 transition-colors ${form.karte === option.wert ? "bg-brand text-mist ring-brand" : "bg-mist ring-slate-ink/15"}`}><input type="radio" name="karte" value={option.wert} checked={form.karte === option.wert} onChange={() => setze("karte", option.wert)} className="sr-only" />{option.text}</label>)}
                </div>
                {fehler.karte && <p className="text-xs text-brand-deep">{fehler.karte}</p>}
                {form.karte === "ja" && <div className="space-y-4 rounded-2xl bg-leaf/10 p-5 ring-1 ring-leaf/30">
                  <p className="text-sm font-semibold">Diese Angaben dürfen veröffentlicht werden:</p>
                  <Check id="karteName" checked={form.karteName} onChange={(v) => setze("karteName", v)} text="Name" />
                  <Check id="karteOrt" checked={form.karteOrt} onChange={(v) => setze("karteOrt", v)} text="Ort" />
                  <Check id="karteQualifikation" checked={form.karteQualifikation} onChange={(v) => setze("karteQualifikation", v)} text="Bezeichnung / Qualifikation" />
                  <Check id="karteWebsite" checked={form.karteWebsite} onChange={(v) => setze("karteWebsite", v)} text="Website" />
                  {(form.karteWebsite || form.website) && <Feld id="website" label="Website" fehler={fehler.website}><input id="website" type="url" maxLength={300} placeholder="https://…" value={form.website} onChange={(e) => setze("website", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.website} /></Feld>}
                </div>}
              </FormAbschnitt>}

              <FormAbschnitt nummer={form.mitgliedschaft === "trainer" ? "05" : "03"} titel="Datenschutz und Erklärung">
                {form.mitgliedschaft === "trainer" && <p className="text-sm text-slate-soft">Die Einwilligung zur Veröffentlichung auf der Wirbelwind-Karte kann unabhängig davon jederzeit mit Wirkung für die Zukunft widerrufen werden.</p>}
                <Check id="datenschutz" checked={form.datenschutz} onChange={(v) => setze("datenschutz", v)} text="Ich habe die Datenschutzhinweise zur Kenntnis genommen und willige in die Verarbeitung meiner Daten zur Begründung und Verwaltung meiner Vereinsmitgliedschaft ein. Details findest du in unserer Datenschutzerklärung." pflicht fehler={fehler.datenschutz} linkTo="/datenschutz" linkText="Datenschutzerklärung" />
                <div className="rounded-2xl bg-mist-deep/60 p-5 text-sm text-slate-soft ring-1 ring-slate-ink/10">Mit dem Absenden beantragst du die Aufnahme in den Verein Wirbelwind – Verein für Coachingförderung. Über die Aufnahme entscheidet der Vorstand.</div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Feld id="erklaerungOrt" label="Ort" pflicht fehler={fehler.erklaerungOrt}><input id="erklaerungOrt" maxLength={100} value={form.erklaerungOrt} onChange={(e) => setze("erklaerungOrt", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.erklaerungOrt} /></Feld>
                  <Feld id="datum" label="Datum" pflicht fehler={fehler.datum}><input id="datum" type="date" value={form.datum} onChange={(e) => setze("datum", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.datum} /></Feld>
                </div>
                <Feld id="unterschrift" label="Vollständiger Name" pflicht fehler={fehler.unterschrift} hinweis="Dein ausgeschriebener Name dient als digitale Bestätigung dieses Antrags."><input id="unterschrift" maxLength={200} value={form.unterschrift} onChange={(e) => setze("unterschrift", e.target.value)} className={inputKlasse} aria-invalid={!!fehler.unterschrift} /></Feld>
              </FormAbschnitt>

              {fehler.allgemein && <p role="alert" className="rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand-deep">{fehler.allgemein}</p>}
              <Button type="submit" disabled={sendet || nachweisLaedt} className="h-auto w-full rounded-full bg-brand px-6 py-4 font-semibold text-mist shadow-none hover:bg-brand-deep sm:w-auto">{sendet ? "Wird übermittelt …" : "Mitgliedsantrag verbindlich absenden"}</Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

function FormAbschnitt({ nummer, titel, beschreibung, children }: { nummer: string; titel: string; beschreibung?: string; children: React.ReactNode }) {
  return <section className="space-y-6 border-t border-slate-ink/10 pt-8"><div className="flex items-start gap-4"><span className="font-display text-2xl font-medium text-brand">{nummer}</span><div><h2 className="font-display text-2xl font-medium tracking-tight">{titel}</h2>{beschreibung && <p className="mt-2 text-sm text-pretty text-slate-soft">{beschreibung}</p>}</div></div>{children}</section>;
}

function Check({ id, checked, onChange, text, pflicht, fehler, linkTo, linkText }: { id: string; checked: boolean; onChange: (wert: boolean) => void; text: string; pflicht?: boolean | undefined; fehler?: string | undefined; linkTo?: string | undefined; linkText?: string | undefined }) {
  return <div><label className="flex cursor-pointer items-start gap-3"><input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand" aria-invalid={!!fehler} /><span className="text-sm text-slate-soft">{text}{linkTo && linkText && <>{" "}<Link to={linkTo} className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2">{linkText}</Link></>} {pflicht && <span className="text-brand">*</span>}</span></label>{fehler && <p className="mt-2 text-xs text-brand-deep">{fehler}</p>}</div>;
}