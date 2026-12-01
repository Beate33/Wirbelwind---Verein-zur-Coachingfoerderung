import { z } from "zod";
import { rufePhp } from "@/lib/benachrichtigung";

const schema = z.object({
  lat: z.number(),
  lng: z.number(),
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(255),
  telefon: z.string().trim().max(40).optional().or(z.literal("")),
  nachricht: z.string().trim().min(10).max(3000),
  datenschutz: z.literal(true),
  website: z.string().max(0).optional(), // Honeypot
});

type Ergebnis = { ok: true } | { ok: false; fehler: string };

/** Leitet eine Kontaktanfrage an eine:n freigegebene:n Coach weiter, ohne deren E-Mail-Adresse öffentlich zu machen.
 *  Die Adresse sucht public/api/coach-anfrage.php auf dem Server heraus. */
export async function sendeCoachAnfrage({ data: eingabe }: { data: z.input<typeof schema> }): Promise<Ergebnis> {
  const data = schema.parse(eingabe);
  try {
    return await rufePhp<Ergebnis>("coach-anfrage.php", data);
  } catch (e) {
    console.error("Coach-Anfrage fehlgeschlagen", e);
    return { ok: false, fehler: "Die Anfrage konnte gerade nicht gesendet werden. Bitte versuche es später erneut." };
  }
}
