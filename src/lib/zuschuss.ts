/** Reine Hilfsfunktionen für das Förder-Board (Browser und Tests). Die Datenbank rechnet verbindlich nach. */

export function berechneZuschuss(rechnungsbetrag: number, satzProzent: number) {
  const zuschuss = Math.round(rechnungsbetrag * satzProzent) / 100;
  const eigenanteil = Math.round((rechnungsbetrag - zuschuss) * 100) / 100;
  return { zuschuss, eigenanteil };
}

const ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function neuesAktenzeichen(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return "WW-" + Array.from(bytes, (b) => ZEICHEN[b % ZEICHEN.length]).join("");
}

export function normalisiereIban(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase();
}

export function istGueltigeIban(eingabe: string): boolean {
  const iban = normalisiereIban(eingabe);
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const umgestellt = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const c of umgestellt) {
    const wert = c >= "A" && c <= "Z" ? String(c.charCodeAt(0) - 55) : c;
    for (const z of wert) rest = (rest * 10 + Number(z)) % 97;
  }
  return rest === 1;
}

export function euro(betrag: number): string {
  return betrag.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
