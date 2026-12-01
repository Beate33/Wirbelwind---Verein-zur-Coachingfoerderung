import { useState } from "react";
import { toast } from "sonner";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Zeile = any;

/** Vorstand schaltet aufgenommene Coaches mit Qualifikationsnachweis auf der öffentlichen Karte frei. */
export function KartenFreigabe({ z, aendern }: { z: Zeile; aendern: (id: string, werte: Record<string, unknown>) => Promise<void> }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!z.trainer_eintrag_gewuenscht) return null;

  const hinweise: string[] = [];
  if (z.status !== "aufgenommen") hinweise.push("Status muss „Aufgenommen“ sein.");
  if (!z.qualifikation_ipe && !z.qualifikation_rit) hinweise.push("Kein Qualifikationsnachweis (IPE oder RIT) angegeben.");
  if (!z.karte_sichtbar) hinweise.push("Keine Einwilligung zur Karte – nur Netzwerk-Eintrag.");

  async function freischalten() {
    setLaeuft(true);
    try {
      const q = new URLSearchParams({ postalcode: z.plz, city: z.ort, country: "Germany", format: "json", limit: "1" });
      const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`);
      const treffer = (await r.json()) as { lat: string; lon: string }[];
      if (!treffer[0]) { toast.error("Ort konnte nicht auf der Karte gefunden werden."); return; }
      await aendern(z.id, { karte_freigegeben: true, karte_lat: Number(treffer[0].lat), karte_lng: Number(treffer[0].lon) });
    } catch {
      toast.error("Ort konnte nicht ermittelt werden.");
    } finally {
      setLaeuft(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl bg-secondary/60 p-4 text-sm">
      <p className="font-semibold">Coaching-Verzeichnis & Karte</p>
      {z.karte_freigegeben ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span>Ist auf der Karte veröffentlicht.</span>
          <button onClick={() => aendern(z.id, { karte_freigegeben: false })} className="rounded-full border border-border px-4 py-2">Von der Karte nehmen</button>
        </div>
      ) : hinweise.length ? (
        <ul className="mt-2 list-disc pl-5 text-muted-foreground">{hinweise.map((h) => <li key={h}>{h}</li>)}</ul>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="text-muted-foreground">Bitte vorher den Qualifikationsnachweis prüfen.</span>
          <button disabled={laeuft} onClick={freischalten} className="rounded-full bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60">
            {laeuft ? "Ort wird gesucht …" : "Nachweis geprüft – auf Karte veröffentlichen"}
          </button>
        </div>
      )}
    </div>
  );
}
