import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
const EMPFAENGER = "post@wirbelwind-verein.de";

const schema = z.object({
  betreff: z.string().trim().min(1).max(200),
  absenderName: z.string().trim().min(1).max(200),
  absenderEmail: z.string().trim().email().max(255),
  einleitung: z.string().trim().min(1).max(300),
  felder: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(100),
        wert: z.string().trim().max(4000),
      }),
    )
    .min(1)
    .max(40),
});

const mitgliedsantragSchema = z
  .object({
    vorname: z.string().trim().min(1).max(100),
    nachname: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255),
    telefon: z.string().trim().max(30).optional().or(z.literal("")),
    strasse: z.string().trim().min(1).max(200),
    plz: z.string().trim().regex(/^\d{5}$/),
    ort: z.string().trim().min(1).max(100),
    beitrag_jaehrlich: z.number().min(36).max(100000),
    satzung_akzeptiert: z.literal(true),
    trainer_eintrag_gewuenscht: z.boolean(),
    qualifikation_ipe: z.boolean(),
    qualifikation_rit: z.boolean(),
    qualifikation_nachweis: z.string().trim().max(1000).optional().or(z.literal("")),
    nachweis_pfad: z
      .string()
      .trim()
      .max(300)
      .regex(/^antraege\/[0-9a-f-]{36}\.[a-z0-9]+$/, "Ungültiger Nachweis-Pfad.")
      .optional()
      .or(z.literal("")),
    karte_sichtbar: z.boolean(),
    karte_name: z.boolean(),
    karte_ort: z.boolean(),
    karte_qualifikation: z.boolean(),
    karte_website: z.boolean(),
    website: z.string().trim().max(300).optional().or(z.literal("")),
    datenschutz: z.literal(true),
    erklaerung_ort: z.string().trim().min(1).max(100),
    erklaerung_datum: z.string().date(),
    unterschrift_name: z.string().trim().min(1).max(200),
  })
  .superRefine((data, ctx) => {
    if (!data.trainer_eintrag_gewuenscht && data.karte_sichtbar) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["karte_sichtbar"], message: "Ein Karteneintrag setzt einen Coach-/Trainer:innen-Eintrag voraus." });
    }
    if (data.karte_sichtbar && (!data.karte_name || !data.karte_ort)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["karte_sichtbar"],
        message: "Für einen Karteneintrag müssen Name und Ort freigegeben sein.",
      });
    }
    if (data.karte_website && !data.website) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["website"],
        message: "Bitte gib die Website an oder entferne die Freigabe.",
      });
    }
  });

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

export const sendeAufnahmeBenachrichtigung = createServerFn({ method: "POST" })
  .inputValidator((data) => schema.parse(data))
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
    if (!lovableKey || !gmailKey) {
      throw new Error("E-Mail-Versand ist nicht konfiguriert.");
    }

    const text = [
      data.einleitung,
      "",
      ...data.felder.map((f) => `${f.label}: ${f.wert || "–"}`),
      "",
      "— Diese Benachrichtigung wurde automatisch von der Wirbelwind-Website gesendet.",
    ].join("\r\n");

    const raw = base64url(
      [
        `To: ${EMPFAENGER}`,
        `Subject: ${mimeHeader(data.betreff)}`,
        `Reply-To: ${data.absenderName} <${data.absenderEmail}>`,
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

export const reicheMitgliedsantragEin = createServerFn({ method: "POST" })
  .inputValidator((data) => mitgliedsantragSchema.parse(data))
  .handler(async ({ data }) => {
    const supabaseUrl = process.env["SUPABASE_URL"];
    const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!supabaseUrl || !publishableKey) {
      throw new Error("Die sichere Übermittlung ist nicht konfiguriert.");
    }

    const supabasePublic = createClient<Database>(supabaseUrl, publishableKey, {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (
            publishableKey.startsWith("sb_") &&
            headers.get("Authorization") === `Bearer ${publishableKey}`
          ) {
            headers.delete("Authorization");
          }
          headers.set("apikey", publishableKey);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { error } = await supabasePublic.from("mitgliedsantraege").insert({
      mitgliedschaft: "vereinsmitglied",
      vorname: data.vorname,
      nachname: data.nachname,
      strasse: data.strasse,
      plz: data.plz,
      ort: data.ort,
      email: data.email,
      telefon: data.telefon || null,
      beitrag_jaehrlich: data.beitrag_jaehrlich,
      satzung_akzeptiert: true,
      trainer_eintrag_gewuenscht: data.trainer_eintrag_gewuenscht,
      datenschutz: true,
      qualifikation_ipe: data.trainer_eintrag_gewuenscht && data.qualifikation_ipe,
      qualifikation_rit: data.trainer_eintrag_gewuenscht && data.qualifikation_rit,
      qualifikation_nachweis: data.trainer_eintrag_gewuenscht ? data.qualifikation_nachweis || null : null,
      qualifikation_nachweis_pfad: data.trainer_eintrag_gewuenscht ? data.nachweis_pfad || null : null,
      karte_sichtbar: data.karte_sichtbar,
      karte_name: data.karte_sichtbar && data.karte_name,
      karte_ort: data.karte_sichtbar && data.karte_ort,
      karte_qualifikation: data.karte_sichtbar && data.karte_qualifikation,
      karte_website: data.karte_sichtbar && data.karte_website,
      website: data.trainer_eintrag_gewuenscht ? data.website || null : null,
      erklaerung_ort: data.erklaerung_ort,
      erklaerung_datum: data.erklaerung_datum,
      unterschrift_name: data.unterschrift_name,
    });
    if (error) {
      console.error(`Mitgliedsantrag konnte nicht gespeichert werden: ${error.message}`);
      throw new Error("Der Mitgliedsantrag konnte nicht gespeichert werden.");
    }

    try {
      await sendeAufnahmeBenachrichtigung({
        data: {
          betreff: `Neuer Mitgliedsantrag von ${data.vorname} ${data.nachname}`,
          absenderName: `${data.vorname} ${data.nachname}`,
          absenderEmail: data.email,
          einleitung: "Ein neuer Mitgliedsantrag ist über die Website eingegangen.",
          felder: [
            { label: "Name", wert: `${data.vorname} ${data.nachname}` },
            { label: "E-Mail", wert: data.email },
            { label: "Telefon", wert: data.telefon || "–" },
            { label: "Anschrift", wert: `${data.strasse}, ${data.plz} ${data.ort}` },
            { label: "Jahresbeitrag", wert: `${data.beitrag_jaehrlich.toFixed(2)} €` },
            { label: "Coach-/Trainer:innen-Eintrag gewünscht", wert: data.trainer_eintrag_gewuenscht ? "Ja" : "Nein, nur Mitgliedschaft" },
            {
              label: "Qualifikation",
              wert:
                [data.qualifikation_ipe && "Kinder- und Jugendcoach (IPE)", data.qualifikation_rit && "Reflex-Integrationstrainer:in (RIT)"]
                  .filter(Boolean)
                  .join(", ") || "Keine Angabe",
            },
            { label: "Qualifikationsnachweis", wert: data.qualifikation_nachweis || "–" },
            { label: "Nachweis-Datei", wert: data.nachweis_pfad ? "Hochgeladen (im Vorstandsbereich einsehbar)" : "–" },
            { label: "Auf Wirbelwind-Karte", wert: data.karte_sichtbar ? "Ja" : "Nein" },
            {
              label: "Freigegebene Kartendaten",
              wert: data.karte_sichtbar
                ? [
                    data.karte_name && "Name",
                    data.karte_ort && "Ort",
                    data.karte_qualifikation && "Bezeichnung / Qualifikation",
                    data.karte_website && "Website",
                  ]
                    .filter(Boolean)
                    .join(", ")
                : "–",
            },
            { label: "Website", wert: data.website || "–" },
            { label: "Ort und Datum", wert: `${data.erklaerung_ort}, ${data.erklaerung_datum}` },
            { label: "Digital bestätigt durch", wert: data.unterschrift_name },
          ],
        },
      });
    } catch (mailFehler) {
      console.error("Benachrichtigungs-Mail zum Mitgliedsantrag fehlgeschlagen:", mailFehler);
    }

    return { eingereicht: true };
  });
