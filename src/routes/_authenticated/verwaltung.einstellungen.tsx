import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { VerwaltungRahmen, eingabeKlasse } from "@/components/verwaltung-rahmen";

export const Route = createFileRoute("/_authenticated/verwaltung/einstellungen")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Vereinsdaten – Wirbelwind Vorstand" },
      { name: "description", content: "Steuerliche Vereinsdaten für Zuwendungsbestätigungen." },
      { property: "og:title", content: "Vereinsdaten – Wirbelwind Vorstand" },
      { property: "og:description", content: "Interner Bereich für den Vorstand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Einstellungen,
});

const db = supabase as any;
type V = {
  steuernummer: string; finanzamt: string; bescheid_art: "freistellung" | "feststellung"; bescheid_datum: string;
  veranlagungszeitraum: string; zweck: string; ort: string; unterzeichner: string; unterschrift_pfad: string | null; maschinell_angezeigt: boolean;
};
const LEER: V = { steuernummer: "", finanzamt: "", bescheid_art: "freistellung", bescheid_datum: "", veranlagungszeitraum: "", zweck: "Förderung der Jugendhilfe", ort: "Melbeck", unterzeichner: "Beate Hauk, 1. Vorsitzende", unterschrift_pfad: null, maschinell_angezeigt: false };

function Einstellungen() {
  const { istVorstand, email } = Route.useRouteContext();
  const qc = useQueryClient();
  const [v, setV] = useState<V>(LEER);
  const [vorschau, setVorschau] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["vereins_einstellungen"],
    enabled: istVorstand,
    queryFn: async () => {
      const { data, error } = await db.from("vereins_einstellungen").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => {
    if (!data) return;
    const n = Object.fromEntries(Object.entries(data).map(([k, x]) => [k, x ?? ""])) as unknown as V;
    setV({ ...LEER, ...n, unterschrift_pfad: data.unterschrift_pfad ?? null });
    if (data.unterschrift_pfad) {
      supabase.storage.from("unterschriften").createSignedUrl(data.unterschrift_pfad, 300).then(({ data: s }) => setVorschau(s?.signedUrl ?? null));
    }
  }, [data]);

  const set = (k: keyof V) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });

  async function speichern(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await db.from("vereins_einstellungen").upsert({
      id: 1,
      steuernummer: v.steuernummer.trim() || null,
      finanzamt: v.finanzamt.trim() || null,
      bescheid_art: v.bescheid_art,
      bescheid_datum: v.bescheid_datum || null,
      veranlagungszeitraum: v.veranlagungszeitraum.trim() || null,
      zweck: v.zweck.trim() || null,
      ort: v.ort.trim() || null,
      unterzeichner: v.unterzeichner.trim() || null,
      unterschrift_pfad: v.unterschrift_pfad,
      maschinell_angezeigt: v.maschinell_angezeigt,
      updated_at: new Date().toISOString(),
    });
    if (error) { toast.error("Speichern fehlgeschlagen."); return; }
    toast.success("Vereinsdaten gespeichert.");
    qc.invalidateQueries({ queryKey: ["vereins_einstellungen"] });
  }

  async function hochladen(e: React.ChangeEvent<HTMLInputElement>) {
    const datei = e.target.files?.[0];
    if (!datei) return;
    if (!/^image\/(png|jpeg)$/.test(datei.type)) { toast.error("Bitte PNG oder JPG verwenden."); return; }
    if (datei.size > 2_000_000) { toast.error("Die Datei ist zu groß (max. 2 MB)."); return; }
    const pfad = `unterschrift.${datei.type === "image/png" ? "png" : "jpg"}`;
    const { error } = await supabase.storage.from("unterschriften").upload(pfad, datei, { upsert: true, contentType: datei.type });
    if (error) { toast.error("Hochladen fehlgeschlagen."); return; }
    setV({ ...v, unterschrift_pfad: pfad });
    setVorschau(URL.createObjectURL(datei));
    toast.success("Unterschrift hochgeladen – bitte noch speichern.");
  }

  return (
    <VerwaltungRahmen istVorstand={istVorstand} email={email}>
      <h1 className="font-display text-3xl">Vereinsdaten</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">
        Diese Angaben erscheinen auf jeder Zuwendungsbestätigung. Solange Steuernummer, Finanzamt, Bescheiddatum und Zweck fehlen, werden die PDFs als „MUSTER – nicht gültig“ gekennzeichnet.
      </p>
      <form onSubmit={speichern} className="mt-8 grid max-w-3xl gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
        <label className="block text-sm">Steuernummer<input value={v.steuernummer} onChange={set("steuernummer")} placeholder="z. B. 33/123/45678" className={eingabeKlasse} /></label>
        <label className="block text-sm">Finanzamt<input value={v.finanzamt} onChange={set("finanzamt")} placeholder="z. B. Lüneburg" className={eingabeKlasse} /></label>
        <label className="block text-sm">Art des Bescheids
          <select value={v.bescheid_art} onChange={set("bescheid_art")} className={eingabeKlasse}>
            <option value="freistellung">Freistellungsbescheid / Anlage zum KSt-Bescheid</option>
            <option value="feststellung">Feststellungsbescheid nach § 60a AO</option>
          </select>
        </label>
        <label className="block text-sm">Datum des Bescheids<input type="date" value={v.bescheid_datum} onChange={set("bescheid_datum")} className={eingabeKlasse} /></label>
        {v.bescheid_art === "freistellung" && (
          <label className="block text-sm">Letzter Veranlagungszeitraum<input value={v.veranlagungszeitraum} onChange={set("veranlagungszeitraum")} placeholder="z. B. 2026" className={eingabeKlasse} /></label>
        )}
        <label className="block text-sm sm:col-span-2">Steuerbegünstigter Zweck<input value={v.zweck} onChange={set("zweck")} className={eingabeKlasse} /></label>
        <label className="block text-sm">Ort der Ausstellung<input value={v.ort} onChange={set("ort")} className={eingabeKlasse} /></label>
        <label className="block text-sm">Unterzeichnende Person<input value={v.unterzeichner} onChange={set("unterzeichner")} className={eingabeKlasse} /></label>

        <div className="space-y-3 border-t border-border pt-4 sm:col-span-2">
          <h2 className="font-display text-lg">Unterschrift</h2>
          <p className="text-sm text-muted-foreground">
            Eine eingefügte Unterschrift ist nur zulässig, wenn ihr dem Finanzamt angezeigt habt, dass ihr Zuwendungsbestätigungen maschinell erstellt. Ohne diese Bestätigung bleibt das Unterschriftsfeld frei zum Unterschreiben von Hand.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={v.maschinell_angezeigt} onChange={(e) => setV({ ...v, maschinell_angezeigt: e.target.checked })} />
            Die maschinelle Erstellung wurde dem Finanzamt angezeigt
          </label>
          <input type="file" accept="image/png,image/jpeg" onChange={hochladen} className="text-sm" />
          {vorschau && <img src={vorschau} alt="Hinterlegte Unterschrift" className="h-16 rounded border border-border bg-background p-1" />}
        </div>
        <div className="sm:col-span-2">
          <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Speichern</button>
        </div>
      </form>
    </VerwaltungRahmen>
  );
}
