import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

// Lädt einen Nachweis (PDF/Bild) in den privaten Speicher „nachweise“ (Ordner antraege/).
// Supabase prüft Dateityp und Größe (Einstellungen der Ablage) und erlaubt nur neue Dateien in antraege/.

const ERLAUBT: Record<string, string[]> = {
  pdf: ["application/pdf"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
  heic: ["image/heic", "image/heif", ""],
};
const MAX = 10 * 1024 * 1024;

const schema = z.object({
  endung: z.string().toLowerCase().refine((e) => e in ERLAUBT, "Dateityp nicht erlaubt."),
  typ: z.string().max(100),
  daten: z.string().min(1).max(Math.ceil((MAX * 4) / 3) + 8),
});

export async function ladeNachweisHoch({ data: eingabe }: { data: z.input<typeof schema> }) {
  const data = schema.parse(eingabe);
  if (!ERLAUBT[data.endung]?.includes(data.typ)) throw new Error("Dateityp nicht erlaubt.");
  const bin = Uint8Array.from(atob(data.daten), (c) => c.charCodeAt(0));
  if (bin.length === 0 || bin.length > MAX) throw new Error("Datei zu groß.");
  const pfad = `antraege/${crypto.randomUUID()}.${data.endung}`;
  const contentType = data.typ || "image/heic";
  const { error } = await supabase.storage
    .from("nachweise")
    .upload(pfad, new Blob([bin], { type: contentType }), { upsert: false, contentType });
  if (error) {
    console.error("Nachweis-Upload fehlgeschlagen", error);
    throw new Error("Upload fehlgeschlagen.");
  }
  return { pfad };
}
