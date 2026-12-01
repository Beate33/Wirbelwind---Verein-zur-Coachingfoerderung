import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

/** Leitet eine Kontaktanfrage an eine:n freigegebene:n Coach weiter, ohne deren E-Mail-Adresse öffentlich zu machen. */
export const sendeCoachAnfrage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: coaches, error } = await supabaseAdmin
      .from("mitgliedsantraege")
      .select("id, vorname, email")
      .eq("karte_freigegeben", true)
      .eq("status", "aufgenommen")
      .eq("karte_lat", data.lat)
      .eq("karte_lng", data.lng)
      .limit(1);
    if (error || !coaches?.length) return { ok: false as const, fehler: "Dieser Coach ist leider nicht mehr erreichbar." };
    const coach = coaches[0]!;
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const td = { coachName: coach.vorname, name: data.name, email: data.email, telefon: data.telefon, nachricht: data.nachricht };
    const key = `${coach.id}-${data.email}-${data.nachricht.length}-${Math.floor(Date.now() / 60000)}`;
    try {
      await sendTemplateEmail("coach-kontaktanfrage", coach.email, { templateData: td, replyTo: data.email, idempotencyKey: `coach-${key}` });
      await sendTemplateEmail("coach-kontaktanfrage", "post@wirbelwind-verein.de", { templateData: { ...td, anVerein: true }, replyTo: data.email, idempotencyKey: `verein-${key}` }).catch((e) => console.error(e));
    } catch (e) {
      console.error("Coach-Anfrage fehlgeschlagen", e);
      return { ok: false as const, fehler: "Die Anfrage konnte gerade nicht gesendet werden. Bitte versuche es später erneut." };
    }
    return { ok: true as const };
  });
