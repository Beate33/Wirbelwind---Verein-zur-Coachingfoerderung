// Läuft nach "vite build": legt für jede öffentliche Seite eine fertige HTML-Datei mit Titel,
// Beschreibung, Vorschau (Open Graph) und Hauptadresse (canonical) an, damit Google und
// geteilte Links sie ohne JavaScript sehen. Quelle sind die head()-Angaben der Routen selbst.
// Ausgabe: "/" → dist/index.html, "/anfrage" → dist/seiten/anfrage.html
// (die .htaccess liefert sie aus).
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DOMAIN = "https://wirbelwind-verein.de";
const SITE_NAME = "Wirbelwind – Verein für Coachingförderung";

type Kopf = { titel: string; beschreibung: string; vorschau?: string; noindex?: boolean; typ?: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const STR = String.raw`"(?:[^"\\]|\\.)*"`;

/** Wert aus einem Ausdruck: "Text" oder Name einer Konstante in derselben Datei. */
function wert(datei: string, ausdruck: string | undefined, fallbackName?: string): string | undefined {
  const a = ausdruck ?? fallbackName;
  if (!a) return undefined;
  if (a.startsWith('"')) return JSON.parse(a);
  const m = datei.match(new RegExp(String.raw`const\s+${a}\s*=\s*(${STR})`));
  return m ? JSON.parse(m[1]) : undefined;
}

function kopfAusRoute(datei: string): Kopf | undefined {
  const head = datei.slice(datei.indexOf("head:"));
  const t = head.match(new RegExp(String.raw`\{\s*title(?:\s*:\s*(${STR}|[A-Za-z_]\w*))?\s*\}`));
  const d = head.match(new RegExp(String.raw`name:\s*"description",\s*content:\s*(${STR}|[A-Za-z_]\w*)`));
  const o = head.match(new RegExp(String.raw`property:\s*"og:description",\s*content:\s*(${STR}|[A-Za-z_]\w*)`));
  if (!t || !d) return undefined;
  const titel = wert(datei, t[1], "title");
  const beschreibung = wert(datei, d[1]);
  if (!titel || !beschreibung) return undefined;
  return { titel, beschreibung, vorschau: o ? wert(datei, o[1]) : undefined, noindex: /content:\s*"noindex"/.test(head) };
}

const seiten = new Map<string, Kopf>();

// 1) Feste Seiten: alle Routen mit staticData { sitemap: true } (wie public/sitemap.xml)
for (const f of readdirSync("src/routes")) {
  if (!f.endsWith(".tsx") || f.includes("$")) continue;
  const datei = readFileSync(join("src/routes", f), "utf8");
  if (!/sitemap:\s*true/.test(datei)) continue;
  const pfad = "/" + f.replace(/\.tsx$/, "").replace(/(^|\.)index$/, "").replaceAll(".", "/");
  const kopf = kopfAusRoute(datei);
  if (!kopf) throw new Error(`SEO: Titel/Beschreibung in ${f} nicht gefunden`);
  seiten.set(pfad.replace(/\/$/, "") || "/", kopf);
}

// HTML-Dateien schreiben
const vorlage = readFileSync("dist/index.html", "utf8");
mkdirSync("dist/seiten", { recursive: true });
for (const [pfad, s] of seiten) {
  const url = DOMAIN + pfad;
  const kopf = [
    `<title>${esc(s.titel)}</title>`,
    `<meta name="description" content="${esc(s.beschreibung)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(s.noindex ? [`<meta name="robots" content="noindex" />`] : []),
    `<meta property="og:title" content="${esc(s.titel)}" />`,
    `<meta property="og:description" content="${esc(s.vorschau ?? s.beschreibung)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="${s.typ ?? "website"}" />`,
    `<meta property="og:locale" content="de_DE" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
  ].join("\n    ");
  const html = vorlage
    .replace(/<title>[\s\S]*?<\/title>\s*/, "")
    .replace(/<meta name="description"[^>]*>\s*/, "")
    .replace("</head>", `  ${kopf}\n  </head>`);
  if (!html.includes(`href="${url}"`)) throw new Error(`SEO: Kopf für ${pfad} nicht eingesetzt`);
  const ziel = pfad === "/" ? "dist/index.html" : `dist/seiten/${pfad.slice(1).replaceAll("/", "--")}.html`;
  writeFileSync(ziel, html);
}
console.log(`SEO: ${seiten.size} Seiten mit fertigem Kopf geschrieben.`);
