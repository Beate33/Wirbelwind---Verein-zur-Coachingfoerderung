import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

export const ladeNachweisHoch = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    if (!ERLAUBT[data.endung]?.includes(data.typ)) throw new Error("Dateityp nicht erlaubt.");
    const bin = Uint8Array.from(atob(data.daten), (c) => c.charCodeAt(0));
    if (bin.length === 0 || bin.length > MAX) throw new Error("Datei zu groß.");
    const pfad = `antraege/${crypto.randomUUID()}.${data.endung}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage
      .from("nachweise")
      .upload(pfad, bin, { upsert: false, contentType: data.typ || "application/octet-stream" });
    if (error) {
      console.error("Nachweis-Upload fehlgeschlagen", error);
      throw new Error("Upload fehlgeschlagen.");
    }
    return { pfad };
  });
