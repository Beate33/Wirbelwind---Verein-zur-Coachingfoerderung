import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const EMPFAENGER = "post@wirbelwind-verein.de";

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

export const sendeAnfrageBenachrichtigung = createServerFn({ method: "POST" })
  .inputValidator((data) => schema.parse(data))
  .handler(async ({ data }) => {
    const betreff = `Neue Coaching-Anfrage von ${data.name}`;
    const text = [
      "Es ist eine neue Anfrage über das Formular auf der Website eingegangen:",
      "",
      `Anliegen für: ${FUER_WEN_LABEL[data.anliegen_fuer] ?? data.anliegen_fuer}`,
      `Name: ${data.name}`,
      `E-Mail: ${data.email}`,
      `Telefon: ${data.telefon || "–"}`,
      `Thema: ${THEMA_LABEL[data.thema] ?? data.thema}`,
      "",
      "Nachricht:",
      data.nachricht,
      "",
      "— Diese Benachrichtigung wurde automatisch von der Wirbelwind-Website gesendet.",
    ].join("\r\n");

    const { sendeMail } = await import("@/lib/mail.server");
    await sendeMail({
      to: EMPFAENGER,
      subject: betreff,
      text,
      replyTo: { name: data.name, email: data.email },
    });

    return { gesendet: true };
  });
