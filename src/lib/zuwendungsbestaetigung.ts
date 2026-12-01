import { PDFDocument, StandardFonts, rgb, degrees, type PDFFont, type PDFPage } from "pdf-lib";
import { betragInWorten } from "./betrag-in-worten";

export interface Spende {
  id: string;
  vorname: string;
  nachname: string;
  strasse: string;
  plz: string;
  ort: string;
  betrag: number;
  zuwendungsdatum: string;
  verzicht_aufwand: boolean;
  bestaetigung_nr: number | null;
  bestaetigt_am: string | null;
}

export interface Vereinsdaten {
  steuernummer: string | null;
  finanzamt: string | null;
  bescheid_art: "freistellung" | "feststellung";
  bescheid_datum: string | null;
  veranlagungszeitraum: string | null;
  zweck: string | null;
  ort: string | null;
  unterzeichner: string | null;
  maschinell_angezeigt: boolean;
}

export const AUSSTELLER = "Wirbelwind – Verein für Coachingförderung, Uelzener Str. 4, 21406 Melbeck";

export function istGueltig(v: Vereinsdaten): boolean {
  return Boolean(v.steuernummer?.trim() && v.finanzamt?.trim() && v.bescheid_datum && v.zweck?.trim());
}

const datum = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "____________";
const euro = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function umbrechen(text: string, font: PDFFont, size: number, breite: number): string[] {
  const zeilen: string[] = [];
  let zeile = "";
  for (const wort of text.split(" ")) {
    const test = zeile ? `${zeile} ${wort}` : wort;
    if (font.widthOfTextAtSize(test, size) > breite && zeile) {
      zeilen.push(zeile);
      zeile = wort;
    } else zeile = test;
  }
  if (zeile) zeilen.push(zeile);
  return zeilen;
}

export async function erzeugeZuwendungsbestaetigung(opts: {
  spende: Spende;
  verein: Vereinsdaten;
  unterschrift?: Uint8Array | null;
  unterschriftTyp?: "png" | "jpg";
  nummer: number | null;
  duplikat: boolean;
}): Promise<Uint8Array> {
  const { spende, verein, nummer, duplikat } = opts;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Zuwendungsbestätigung ${nummer ?? ""}`.trim());
  const page = pdf.addPage([595.28, 841.89]);
  const f = await pdf.embedFont(StandardFonts.Helvetica);
  const fb = await pdf.embedFont(StandardFonts.HelveticaBold);
  const L = 56;
  const B = 595.28 - 2 * L;
  let y = 790;
  const ink = rgb(0.1, 0.1, 0.1);

  const text = (t: string, opt: { size?: number; bold?: boolean; x?: number } = {}) => {
    const size = opt.size ?? 9.5;
    const font = opt.bold ? fb : f;
    for (const z of umbrechen(t, font, size, B - ((opt.x ?? L) - L))) {
      page.drawText(z, { x: opt.x ?? L, y, size, font, color: ink });
      y -= size * 1.35;
    }
  };
  const box = (p: PDFPage, x: number, yy: number, an: boolean) => {
    p.drawRectangle({ x, y: yy - 1, width: 8, height: 8, borderColor: ink, borderWidth: 0.8 });
    if (an) p.drawText("X", { x: x + 1.4, y: yy, size: 8, font: fb, color: ink });
  };
  const feld = (label: string, wert: string, x: number, w: number) => {
    page.drawRectangle({ x, y: y - 22, width: w, height: 30, borderColor: ink, borderWidth: 0.6 });
    page.drawText(label, { x: x + 4, y: y - 1, size: 7, font: f, color: ink });
    page.drawText(wert, { x: x + 4, y: y - 15, size: 10, font: fb, color: ink });
  };

  text(`Aussteller (Bezeichnung und Anschrift der steuerbegünstigten Einrichtung)`, { size: 7.5 });
  text(AUSSTELLER, { bold: true, size: 10 });
  y -= 10;
  text("Bestätigung über Geldzuwendungen", { bold: true, size: 13 });
  text("im Sinne des § 10b des Einkommensteuergesetzes an eine der in § 5 Abs. 1 Nr. 9 des Körperschaftsteuergesetzes bezeichneten Körperschaften, Personenvereinigungen oder Vermögensmassen", { size: 8.5 });
  if (nummer) text(`Lfd. Nr. ${nummer}${duplikat ? " – Duplikat" : ""}`, { size: 8.5, bold: true });
  y -= 14;

  feld("Name und Anschrift des Zuwendenden", `${spende.vorname} ${spende.nachname}, ${spende.strasse}, ${spende.plz} ${spende.ort}`, L, B);
  y -= 40;
  const w3 = B / 3;
  feld("Betrag der Zuwendung – in Ziffern –", `${euro(spende.betrag)} €`, L, w3 - 6);
  feld("– in Buchstaben –", "", L + w3, w3 - 6);
  feld("Tag der Zuwendung", datum(spende.zuwendungsdatum), L + 2 * w3, w3);
  // Betrag in Worten ggf. kleiner, damit er ins Feld passt
  const worte = betragInWorten(spende.betrag);
  let s = 10;
  while (fb.widthOfTextAtSize(worte, s) > w3 - 14 && s > 5.5) s -= 0.5;
  page.drawRectangle({ x: L + w3 + 2, y: y - 18, width: w3 - 10, height: 12, color: rgb(1, 1, 1) });
  page.drawText(worte, { x: L + w3 + 4, y: y - 15, size: s, font: fb, color: ink });
  y -= 44;

  text("Es handelt sich um den Verzicht auf Erstattung von Aufwendungen");
  box(page, L, y, spende.verzicht_aufwand);
  page.drawText("Ja", { x: L + 12, y, size: 9.5, font: f, color: ink });
  box(page, L + 50, y, !spende.verzicht_aufwand);
  page.drawText("Nein", { x: L + 62, y, size: 9.5, font: f, color: ink });
  y -= 22;

  const st = verein.steuernummer || "____________";
  const fa = verein.finanzamt || "____________";
  const zweck = verein.zweck || "____________";
  const frei = verein.bescheid_art === "freistellung";
  box(page, L, y, frei);
  text(`Wir sind wegen ${zweck} nach dem Freistellungsbescheid bzw. nach der Anlage zum Körperschaftsteuerbescheid des Finanzamtes ${fa}, StNr. ${st}, vom ${frei ? datum(verein.bescheid_datum) : "____________"} für den letzten Veranlagungszeitraum ${frei ? verein.veranlagungszeitraum || "______" : "______"} nach § 5 Abs. 1 Nr. 9 des Körperschaftsteuergesetzes von der Körperschaftsteuer und nach § 3 Nr. 6 des Gewerbesteuergesetzes von der Gewerbesteuer befreit.`, { x: L + 14 });
  y -= 6;
  box(page, L, y, !frei);
  text(`Die Einhaltung der satzungsmäßigen Voraussetzungen nach den §§ 51, 59, 60 und 61 AO wurde vom Finanzamt ${fa}, StNr. ${st}, mit Bescheid vom ${!frei ? datum(verein.bescheid_datum) : "____________"} nach § 60a AO gesondert festgestellt. Wir fördern nach unserer Satzung ${zweck}.`, { x: L + 14 });
  y -= 10;
  text(`Es wird bestätigt, dass die Zuwendung nur zur ${zweck} verwendet wird.`, { bold: true });
  y -= 30;

  // Unterschrift
  const sigY = y;
  if (opts.unterschrift && verein.maschinell_angezeigt) {
    const img = opts.unterschriftTyp === "jpg" ? await pdf.embedJpg(opts.unterschrift) : await pdf.embedPng(opts.unterschrift);
    const sc = img.scaleToFit(170, 45);
    page.drawImage(img, { x: L + 200, y: sigY + 2, width: sc.width, height: sc.height });
  }
  page.drawText(`${verein.ort || "________"}, ${datum(new Date().toISOString())}`, { x: L, y: sigY + 6, size: 10, font: f, color: ink });
  page.drawLine({ start: { x: L, y: sigY }, end: { x: L + B, y: sigY }, thickness: 0.6, color: ink });
  y = sigY - 11;
  text(`(Ort, Datum und Unterschrift des Zuwendungsempfängers)${verein.unterzeichner ? " – " + verein.unterzeichner : ""}`, { size: 7.5 });
  if (verein.maschinell_angezeigt && opts.unterschrift) {
    text("Diese Zuwendungsbestätigung wurde maschinell erstellt; die Verwendung wurde dem Finanzamt angezeigt.", { size: 7.5 });
  }
  y -= 18;

  text("Hinweis:", { bold: true, size: 8 });
  text("Wer vorsätzlich oder grob fahrlässig eine unrichtige Zuwendungsbestätigung erstellt oder veranlasst, dass Zuwendungen nicht zu den in der Zuwendungsbestätigung angegebenen steuerbegünstigten Zwecken verwendet werden, haftet für die entgangene Steuer (§ 10b Abs. 4 EStG, § 9 Abs. 3 KStG, § 9 Nr. 5 GewStG).", { size: 8 });
  y -= 4;
  text("Diese Bestätigung wird nicht als Nachweis für die steuerliche Berücksichtigung der Zuwendung anerkannt, wenn das Datum des Freistellungsbescheides länger als 5 Jahre bzw. das Datum der Feststellung der Einhaltung der satzungsmäßigen Voraussetzungen nach § 60a Abs. 1 AO länger als 3 Jahre seit Ausstellung des Bescheides zurückliegt (§ 63 Abs. 5 AO).", { size: 8 });

  if (!istGueltig(verein)) {
    page.drawText("MUSTER – nicht gültig", {
      x: 95, y: 250, size: 46, font: fb, color: rgb(0.85, 0.15, 0.15), opacity: 0.25, rotate: degrees(40),
    });
  }
  return pdf.save();
}
