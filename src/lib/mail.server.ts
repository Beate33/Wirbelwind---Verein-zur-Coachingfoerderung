// Zentrale Stelle für den E-Mail-Versand der Website.
// Versand per SMTP über das eigene Postfach (Port 465, SSL).
// Einstellungen: SMTP_HOST, SMTP_USER, SMTP_PASSWORD (siehe .env.example).
import nodemailer from "nodemailer";

const ABSENDER_NAME = "Wirbelwind";

export interface MailNachricht {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string | { name?: string; email: string };
}

export async function sendeMail(nachricht: MailNachricht): Promise<void> {
  const host = process.env["SMTP_HOST"];
  const user = process.env["SMTP_USER"];
  const password = process.env["SMTP_PASSWORD"];
  if (!host || !user || !password) {
    throw new Error("E-Mail-Versand ist nicht konfiguriert (SMTP_HOST, SMTP_USER, SMTP_PASSWORD).");
  }

  const transporter = nodemailer.createTransport({
    host,
    port: 465,
    secure: true,
    auth: { user, pass: password },
  });

  const replyTo =
    typeof nachricht.replyTo === "object"
      ? { name: nachricht.replyTo.name ?? "", address: nachricht.replyTo.email }
      : nachricht.replyTo;

  await transporter.sendMail({
    from: { name: ABSENDER_NAME, address: user },
    to: nachricht.to,
    subject: nachricht.subject,
    text: nachricht.text,
    ...(nachricht.html ? { html: nachricht.html } : {}),
    ...(replyTo ? { replyTo } : {}),
  });
}
