const EINER = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun",
  "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const ZEHNER = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

function unterTausend(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let s = h ? EINER[h] + "hundert" : "";
  if (r < 20) s += EINER[r];
  else {
    const e = r % 10;
    s += (e ? EINER[e] + "und" : "") + ZEHNER[Math.floor(r / 10)];
  }
  return s;
}

/** Ganze Zahl in deutsche Zahlwörter (bis 999.999.999). */
export function zahlInWorten(n: number): string {
  if (n === 0) return "null";
  const mio = Math.floor(n / 1_000_000);
  const tsd = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  let s = "";
  if (mio) s += mio === 1 ? "einemillion" : unterTausend(mio) + "millionen";
  if (tsd) s += unterTausend(tsd) + "tausend";
  if (rest) s += unterTausend(rest);
  if (s.endsWith("ein")) s += "s"; // 1 → eins, 101 → hunderteins
  return s;
}

/** Betrag in Euro in Worten, wie im BMF-Muster gefordert. */
export function betragInWorten(betrag: number): string {
  const cent = Math.round(betrag * 100);
  const euro = Math.floor(cent / 100);
  const c = cent % 100;
  const e = zahlInWorten(euro).replace(/eins$/, "ein");
  let s = `${e} Euro`;
  if (c) s += ` ${zahlInWorten(c).replace(/eins$/, "ein")} Cent`;
  return s;
}
