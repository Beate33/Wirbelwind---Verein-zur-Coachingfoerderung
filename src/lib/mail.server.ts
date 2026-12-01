// Zentrale Stelle für den E-Mail-Versand der Website.
// Der Versand wird neu eingerichtet – bis dahin wirft sendeMail einen Fehler,
// damit kein Formular eine Zustellung vortäuscht.

export interface MailNachricht {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export async function sendeMail(nachricht: MailNachricht): Promise<void> {
  console.error(
    `[Mail] Versand noch nicht eingerichtet – Mail an ${nachricht.to} („${nachricht.subject}“) wurde nicht gesendet.`,
  );
  throw new Error("E-Mail-Versand ist noch nicht eingerichtet.");
}
