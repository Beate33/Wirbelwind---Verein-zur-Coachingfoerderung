import { useState } from "react";

const IBAN = "DE20 1101 0101 5288 1000 51";

/** Spendenkonto direkt oben auf der Startseite, mit „IBAN kopieren“. */
export function SpendenKasten() {
  const [meldung, setMeldung] = useState("");

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(IBAN.replaceAll(" ", ""));
      setMeldung("Kopiert – danke dir!");
    } catch {
      setMeldung("Bitte markiere die IBAN und kopiere sie von Hand.");
    }
  }

  return (
    <div id="spenden" className="mt-8 max-w-md scroll-mt-6 rounded-2xl bg-mist-deep/70 p-5 ring-1 ring-black/5">
      <p className="font-display text-xl font-medium">Magst du mit einer Spende helfen?</p>
      <p className="mt-1 text-sm text-slate-soft">Jeder Beitrag, ob groß oder klein, hilft, Coaching für Kinder möglich zu machen.</p>
      <p className="mt-3 text-sm">Kontoinhaberin: Beate Hauk · Verwendungszweck: Spende Wirbelwind</p>
      <p className="mt-1 select-all font-semibold tabular-nums">{IBAN}</p>
      <button type="button" onClick={kopieren} className="mt-3 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-mist transition-colors hover:bg-brand-deep">
        IBAN kopieren
      </button>
      <p aria-live="polite" className="text-xs text-leaf-deep">{meldung}</p>
      <p className="mt-2 text-xs text-slate-soft">Gemeinnützigkeit beantragt (Stand: Dezember 2026)</p>
    </div>
  );
}
