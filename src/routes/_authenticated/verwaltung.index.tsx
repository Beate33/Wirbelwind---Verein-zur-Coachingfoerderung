import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { VerwaltungRahmen, eingabeKlasse } from "@/components/verwaltung-rahmen";
import { erzeugeZuwendungsbestaetigung, istGueltig, type Spende, type Vereinsdaten } from "@/lib/zuwendungsbestaetigung";

export const Route = createFileRoute("/_authenticated/verwaltung/")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Spendenverwaltung – Wirbelwind" },
      { name: "description", content: "Interne Spendenverwaltung des Vereins Wirbelwind." },
      { property: "og:title", content: "Spendenverwaltung – Wirbelwind" },
      { property: "og:description", content: "Interner Bereich für den Vorstand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Spenden,
});

const db = supabase as any;

const schema = z.object({
  vorname: z.string().trim().min(1, "Bitte Vorname angeben").max(100),
  nachname: z.string().trim().min(1, "Bitte Nachname angeben").max(100),
  strasse: z.string().trim().min(1, "Bitte Straße angeben").max(200),
  plz: z.string().trim().regex(/^\d{5}$/, "PLZ: 5 Ziffern"),
  ort: z.string().trim().min(1, "Bitte Ort angeben").max(100),
  betrag: z.coerce.number({ message: "Betrag fehlt" }).positive("Betrag muss größer als 0 sein").max(10_000_000),
  zuwendungsdatum: z.string().min(1, "Bitte Datum angeben"),
  verzicht_aufwand: z.boolean(),
});
type Form = { vorname: string; nachname: string; strasse: string; plz: string; ort: string; betrag: string; zuwendungsdatum: string; verzicht_aufwand: boolean };
const LEER: Form = { vorname: "", nachname: "", strasse: "", plz: "", ort: "", betrag: "", zuwendungsdatum: new Date().toISOString().slice(0, 10), verzicht_aufwand: false };

const euro = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

function Spenden() {
  const { istVorstand, email } = Route.useRouteContext();
  const qc = useQueryClient();
  const [suche, setSuche] = useState("");
  const [bearbeiten, setBearbeiten] = useState<{ id: string | null; form: Form } | null>(null);
  const [fehler, setFehler] = useState<Record<string, string>>({});
  const [pdfLaedt, setPdfLaedt] = useState<string | null>(null);

  const { data: spenden = [], isLoading } = useQuery({
    queryKey: ["spenden"],
    enabled: istVorstand,
    queryFn: async () => {
      const { data, error } = await db.from("spenden").select("*").order("zuwendungsdatum", { ascending: false });
      if (error) throw error;
      return (data as Spende[]).map((s) => ({ ...s, betrag: Number(s.betrag) }));
    },
  });

  const gefiltert = useMemo(() => {
    const q = suche.toLowerCase();
    return spenden.filter((s) => `${s.vorname} ${s.nachname} ${s.ort}`.toLowerCase().includes(q));
  }, [spenden, suche]);
  const proJahr = useMemo(() => {
    const m = new Map<string, number>();
    spenden.forEach((s) => m.set(s.zuwendungsdatum.slice(0, 4), (m.get(s.zuwendungsdatum.slice(0, 4)) ?? 0) + s.betrag));
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [spenden]);

  async function speichern(e: React.FormEvent) {
    e.preventDefault();
    if (!bearbeiten) return;
    const r = schema.safeParse(bearbeiten.form);
    if (!r.success) {
      setFehler(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setFehler({});
    const q = bearbeiten.id ? db.from("spenden").update(r.data).eq("id", bearbeiten.id) : db.from("spenden").insert(r.data);
    const { error } = await q;
    if (error) { toast.error("Speichern fehlgeschlagen."); return; }
    toast.success("Spende gespeichert.");
    setBearbeiten(null);
    qc.invalidateQueries({ queryKey: ["spenden"] });
  }

  async function pdfErstellen(s: Spende) {
    setPdfLaedt(s.id);
    try {
      const { data: v, error: ve } = await db.from("vereins_einstellungen").select("*").eq("id", 1).maybeSingle();
      if (ve) throw ve;
      const verein = (v ?? { bescheid_art: "freistellung", maschinell_angezeigt: false }) as Vereinsdaten & { unterschrift_pfad?: string | null };
      const gueltig = istGueltig(verein);
      let nummer: number | null = null;
      let duplikat = false;
      if (gueltig) {
        const { data, error } = await db.rpc("vergib_bestaetigungsnummer", { _spende_id: s.id });
        if (error) throw error;
        nummer = data?.[0]?.nummer ?? null;
        duplikat = data?.[0]?.duplikat ?? false;
      }
      let unterschrift: Uint8Array | null = null;
      let typ: "png" | "jpg" = "png";
      if (verein.unterschrift_pfad && verein.maschinell_angezeigt) {
        const { data: blob } = await supabase.storage.from("unterschriften").download(verein.unterschrift_pfad);
        if (blob) {
          unterschrift = new Uint8Array(await blob.arrayBuffer());
          typ = /\.jpe?g$/i.test(verein.unterschrift_pfad) ? "jpg" : "png";
        }
      }
      const bytes = await erzeugeZuwendungsbestaetigung({ spende: s, verein, unterschrift, unterschriftTyp: typ, nummer, duplikat });
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `Zuwendungsbestaetigung_${nummer ?? "MUSTER"}_${s.nachname}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      if (!gueltig) toast.info("Muster erstellt – trage Steuernummer, Finanzamt und Bescheid in den Vereinsdaten ein, damit die Bestätigung gültig wird.");
      else if (duplikat) toast.info("Für diese Spende gab es schon eine Bestätigung – das PDF ist als Duplikat gekennzeichnet.");
      qc.invalidateQueries({ queryKey: ["spenden"] });
    } catch (err) {
      console.error(err);
      toast.error("PDF konnte nicht erstellt werden.");
    } finally {
      setPdfLaedt(null);
    }
  }

  async function loeschen(s: Spende) {
    if (s.bestaetigung_nr) { toast.error("Bestätigte Spenden können nicht gelöscht werden."); return; }
    if (!confirm(`Spende von ${s.vorname} ${s.nachname} löschen?`)) return;
    const { error } = await db.from("spenden").delete().eq("id", s.id);
    if (error) { toast.error("Löschen fehlgeschlagen."); return; }
    qc.invalidateQueries({ queryKey: ["spenden"] });
  }

  const F = (k: keyof Form, label: string, type = "text", cls = "") => (
    <label className={`block text-sm ${cls}`}>
      {label}
      <input
        type={type}
        step={type === "number" ? "0.01" : undefined}
        value={bearbeiten!.form[k] as string}
        onChange={(e) => setBearbeiten({ ...bearbeiten!, form: { ...bearbeiten!.form, [k]: e.target.value } })}
        className={eingabeKlasse}
      />
      {fehler[k] && <span className="text-xs text-destructive">{fehler[k]}</span>}
    </label>
  );

  return (
    <VerwaltungRahmen istVorstand={istVorstand} email={email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Spenden</h1>
          <p className="mt-1 text-muted-foreground">Erfassen und Zuwendungsbestätigungen erstellen.</p>
        </div>
        <button onClick={() => { setFehler({}); setBearbeiten({ id: null, form: LEER }); }} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
          Neue Spende
        </button>
      </div>

      {proJahr.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {proJahr.map(([jahr, summe]) => (
            <div key={jahr} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="text-xs text-muted-foreground">Summe {jahr}</p>
              <p className="font-display text-xl">{euro(summe)}</p>
            </div>
          ))}
        </div>
      )}

      {bearbeiten && (
        <form onSubmit={speichern} className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-6">
          <h2 className="font-display text-xl sm:col-span-6">{bearbeiten.id ? "Spende bearbeiten" : "Neue Spende"}</h2>
          {F("vorname", "Vorname", "text", "sm:col-span-3")}
          {F("nachname", "Nachname", "text", "sm:col-span-3")}
          {F("strasse", "Straße und Hausnummer", "text", "sm:col-span-6")}
          {F("plz", "PLZ", "text", "sm:col-span-2")}
          {F("ort", "Ort", "text", "sm:col-span-4")}
          {F("betrag", "Betrag in Euro", "number", "sm:col-span-3")}
          {F("zuwendungsdatum", "Tag der Zuwendung", "date", "sm:col-span-3")}
          <label className="flex items-center gap-2 text-sm sm:col-span-6">
            <input type="checkbox" checked={bearbeiten.form.verzicht_aufwand} onChange={(e) => setBearbeiten({ ...bearbeiten, form: { ...bearbeiten.form, verzicht_aufwand: e.target.checked } })} />
            Es handelt sich um den Verzicht auf Erstattung von Aufwendungen
          </label>
          <div className="flex gap-3 sm:col-span-6">
            <button className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">Speichern</button>
            <button type="button" onClick={() => setBearbeiten(null)} className="rounded-full border border-border px-5 py-2 text-sm">Abbrechen</button>
          </div>
        </form>
      )}

      <input placeholder="Suchen nach Name oder Ort …" value={suche} onChange={(e) => setSuche(e.target.value)} className={`${eingabeKlasse} mt-8 max-w-sm`} />

      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr><th className="p-3">Datum</th><th className="p-3">Name</th><th className="p-3">Ort</th><th className="p-3 text-right">Betrag</th><th className="p-3">Bestätigung</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Lädt …</td></tr>}
            {!isLoading && gefiltert.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Noch keine Spenden erfasst.</td></tr>}
            {gefiltert.map((s) => (
              <tr key={s.id} className="border-b border-border last:border-0">
                <td className="p-3">{new Date(s.zuwendungsdatum).toLocaleDateString("de-DE")}</td>
                <td className="p-3">{s.vorname} {s.nachname}</td>
                <td className="p-3">{s.plz} {s.ort}</td>
                <td className="p-3 text-right">{euro(s.betrag)}</td>
                <td className="p-3">{s.bestaetigung_nr ? `Nr. ${s.bestaetigung_nr}` : "–"}</td>
                <td className="flex justify-end gap-2 p-3">
                  <button disabled={pdfLaedt === s.id} onClick={() => pdfErstellen(s)} className="rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground disabled:opacity-60">
                    {pdfLaedt === s.id ? "…" : "PDF erstellen"}
                  </button>
                  {!s.bestaetigung_nr && (
                    <>
                      <button onClick={() => { setFehler({}); setBearbeiten({ id: s.id, form: { ...s, betrag: String(s.betrag) } }); }} className="rounded-full border border-border px-3 py-1 text-xs">Bearbeiten</button>
                      <button onClick={() => loeschen(s)} className="rounded-full border border-border px-3 py-1 text-xs">Löschen</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </VerwaltungRahmen>
  );
}
