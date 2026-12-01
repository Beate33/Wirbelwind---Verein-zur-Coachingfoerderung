import { z } from "zod";
import { sendeBenachrichtigung } from "@/lib/benachrichtigung";


const schema = z.object({
  anliegen_fuer: z.enum(["kind", "jugendlicher", "erwachsener"]),
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  telefon: z.string().trim().max(30).optional().or(z.literal("")),
  thema: z.enum(["coaching", "reflexintegration", "beides", "unsicher"]),
  nachricht: z.string().trim().min(1).max(2000),
});

const FUER_WEN_LABEL: Record<string, string> = {
  kind: "Für ein Kind",
  jugendlicher: "Für eine*n Jugendliche*n",
  erwachsener: "Für mich selbst",
};

const THEMA_LABEL: Record<string, string> = {
  coaching: "Coaching",
  reflexintegration: "Reflexintegration",
  beides: "Beides",
  unsicher: "Unsicher",
};

export async function sendeAnfrageBenachrichtigung({ data: eingabe }: { data: z.input<typeof schema> }) {
  const data = schema.parse(eingabe);
  await sendeBenachrichtigung({
    betreff: `Neue Coaching-Anfrage von ${data.name}`,
    absenderName: data.name,
    absenderEmail: data.email,
    einleitung: "Es ist eine neue Anfrage über das Formular auf der Website eingegangen:",
    felder: [
      { label: "Anliegen für", wert: FUER_WEN_LABEL[data.anliegen_fuer] ?? data.anliegen_fuer },
      { label: "Name", wert: data.name },
      { label: "E-Mail", wert: data.email },
      { label: "Telefon", wert: data.telefon || "–" },
      { label: "Thema", wert: THEMA_LABEL[data.thema] ?? data.thema },
      { label: "Nachricht", wert: data.nachricht },
    ],
  });
  return { gesendet: true };
}
