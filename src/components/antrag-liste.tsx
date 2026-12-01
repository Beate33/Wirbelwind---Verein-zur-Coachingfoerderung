import { useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { eingabeKlasse } from "@/components/verwaltung-rahmen";

// Zeilen kommen aus zwei unterschiedlichen Tabellen; Felder werden in den Seiten gelesen.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Zeile = any;

export function AntragListe({
  tabelle, titel, untertitel, statusWerte, aktiv, suchtext, kurz, details, extra,
}: {
  tabelle: "mitgliedsantraege" | "foerderantraege";
  titel: string;
  untertitel: string;
  statusWerte: Record<string, string>;
  aktiv: boolean;
  suchtext: (z: Zeile) => string;
  kurz: (z: Zeile) => ReactNode;
  details: (z: Zeile) => [string, ReactNode][];
  extra?: (z: Zeile, aendern: (id: string, werte: Record<string, unknown>) => Promise<void>) => ReactNode;
}) {
  const qc = useQueryClient();
  const [suche, setSuche] = useState("");
  const [filter, setFilter] = useState("alle");
  const [offen, setOffen] = useState<string | null>(null);
  const [notiz, setNotiz] = useState("");

  const { data = [], isLoading, error } = useQuery({
    queryKey: [tabelle],
    enabled: aktiv,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from(tabelle).select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Zeile[];
    },
  });

  const liste = useMemo(() => {
    const q = suche.toLowerCase();
    return data.filter((z) => (filter === "alle" || z.status === filter) && suchtext(z).toLowerCase().includes(q));
  }, [data, suche, filter, suchtext]);

  async function aendern(id: string, werte: Record<string, unknown>) {
    const { error } = await (supabase as any).from(tabelle).update(werte).eq("id", id);
    if (error) { toast.error("Speichern fehlgeschlagen."); return; }
    toast.success("Gespeichert.");
    qc.invalidateQueries({ queryKey: [tabelle] });
  }

  return (
    <div>
      <h1 className="font-display text-3xl">{titel}</h1>
      <p className="mt-1 text-muted-foreground">{untertitel}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <input placeholder="Suchen …" value={suche} onChange={(e) => setSuche(e.target.value)} className={`${eingabeKlasse} mt-0 max-w-xs`} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${eingabeKlasse} mt-0 max-w-xs`}>
          <option value="alle">Alle ({data.length})</option>
          {Object.entries(statusWerte).map(([k, l]) => (
            <option key={k} value={k}>{l} ({data.filter((z) => z.status === k).length})</option>
          ))}
        </select>
      </div>
      {isLoading && <p className="mt-6 text-muted-foreground">Wird geladen …</p>}
      {error && <p className="mt-6 text-destructive">Daten konnten nicht geladen werden.</p>}
      {!isLoading && liste.length === 0 && <p className="mt-6 text-muted-foreground">Keine Einträge.</p>}
      <ul className="mt-6 space-y-3">
        {liste.map((z) => (
          <li key={z.id} className="rounded-2xl border border-border bg-card">
            <button
              className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left"
              onClick={() => { setOffen(offen === z.id ? null : z.id); setNotiz(z.notiz ?? ""); }}
            >
              <div>{kurz(z)}<p className="text-xs text-muted-foreground">Eingang: {new Date(z.created_at).toLocaleDateString("de-DE")}</p></div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{statusWerte[z.status] ?? z.status}</span>
            </button>
            {offen === z.id && (
              <div className="border-t border-border p-4">
                <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {details(z).map(([k, v]) => (
                    <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="whitespace-pre-wrap">{v || "–"}</dd></div>
                  ))}
                </dl>
                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <label className="text-sm">Status
                    <select className={eingabeKlasse} value={z.status} onChange={(e) => aendern(z.id, { status: e.target.value })}>
                      {Object.entries(statusWerte).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                  </label>
                  <label className="min-w-64 flex-1 text-sm">Interne Notiz
                    <input className={eingabeKlasse} value={notiz} maxLength={2000} onChange={(e) => setNotiz(e.target.value)} />
                  </label>
                  <button onClick={() => aendern(z.id, { notiz: notiz.trim() || null })} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">Notiz speichern</button>
                </div>
                {extra?.(z, aendern)}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const janein = (b: unknown) => (b ? "Ja" : "Nein");
