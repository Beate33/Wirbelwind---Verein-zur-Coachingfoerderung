// Schickt eine Benachrichtigung an den Verein (post@wirbelwind-verein.de).
// Versand erfolgt über public/api/benachrichtigung.php (SMTP über das eigene Postfach).

export interface Benachrichtigung {
  betreff: string;
  absenderName: string;
  absenderEmail: string;
  einleitung: string;
  felder: { label: string; wert: string }[];
}

export async function rufePhp<T = { ok: boolean }>(datei: string, daten: unknown): Promise<T> {
  const antwort = await fetch(`/api/${datei}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(daten),
  });
  const ergebnis = (await antwort.json().catch(() => null)) as T | null;
  if (!antwort.ok || !ergebnis) throw new Error(`${datei} fehlgeschlagen [${antwort.status}]`);
  return ergebnis;
}

export async function sendeBenachrichtigung(n: Benachrichtigung): Promise<void> {
  await rufePhp("benachrichtigung.php", n);
}
