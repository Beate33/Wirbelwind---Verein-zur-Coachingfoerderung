import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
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

function base64url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function mimeHeader(value: string): string {
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  const bytes = new TextEncoder().encode(value);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `=?UTF-8?B?${btoa(bin)}?=`;
}

export const sendeAnfrageBenachrichtigung = createServerFn({ method: "POST" })
  .inputValidator((data) => schema.parse(data))
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
    if (!lovableKey || !gmailKey) {
      throw new Error("E-Mail-Versand ist nicht konfiguriert.");
    }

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

    const raw = base64url(
      [
        `To: ${EMPFAENGER}`,
        `Subject: ${mimeHeader(betreff)}`,
        `Reply-To: ${data.name} <${data.email}>`,
        "MIME-Version: 1.0",
        'Content-Type: text/plain; charset="UTF-8"',
        "",
        text,
      ].join("\r\n"),
    );

    const response = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": gmailKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });

    if (!response.ok) {
      const fehlertext = await response.text();
      console.error(`Gmail-Versand fehlgeschlagen [${response.status}]: ${fehlertext}`);
      throw new Error(`Benachrichtigung konnte nicht gesendet werden [${response.status}]`);
    }

    return { gesendet: true };
  });
