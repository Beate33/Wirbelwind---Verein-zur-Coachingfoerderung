import { createFileRoute } from "@tanstack/react-router";
import { VerwaltungRahmen } from "@/components/verwaltung-rahmen";
import { AntragListe } from "@/components/antrag-liste";

export const Route = createFileRoute("/_authenticated/verwaltung/foerderantraege")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Förderanträge – Wirbelwind Vorstand" },
      { name: "description", content: "Interne Verwaltung der Förderanträge des Vereins Wirbelwind." },
      { property: "og:title", content: "Förderanträge – Wirbelwind Vorstand" },
      { property: "og:description", content: "Interner Bereich für den Vorstand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Foerderantraege,
});

const STATUS = { eingegangen: "Eingegangen", in_pruefung: "In Prüfung", bewilligt: "Bewilligt", abgelehnt: "Abgelehnt", abgeschlossen: "Abgeschlossen" };
const s = (v: unknown) => (v == null ? "" : String(v));

function Foerderantraege() {
  const { istVorstand, email } = Route.useRouteContext();
  return (
    <VerwaltungRahmen istVorstand={istVorstand} email={email}>
      <AntragListe
        tabelle="foerderantraege"
        titel="Förderanträge"
        untertitel="Anträge von Familien prüfen und bewilligen (Zuschuss 60 %)."
        statusWerte={STATUS}
        aktiv={istVorstand}
        suchtext={(z) => `${s(z.aktenzeichen)} ${s(z.kontakt_name)} ${s(z.kind_vorname)} ${s(z.ort)}`}
        kurz={(z) => (
          <p className="font-medium">
            {s(z.aktenzeichen)} · {s(z.kontakt_name)}
            <span className="ml-2 text-sm font-normal text-muted-foreground">für {s(z.kind_vorname)}{z.kind_alter ? ` (${s(z.kind_alter)})` : ""} · {s(z.ort)}</span>
          </p>
        )}
        details={(z) => [
          ["Aktenzeichen", s(z.aktenzeichen)],
          ["Kontaktperson", s(z.kontakt_name)],
          ["Kontakt", `${s(z.email)}${z.telefon ? `\n${s(z.telefon)}` : ""}`],
          ["Wohnort", `${s(z.plz)} ${s(z.ort)}`],
          ["Kind / Jugendliche:r", `${s(z.kind_vorname)}${z.kind_alter ? `, ${s(z.kind_alter)} Jahre` : ""}`],
          ["Gewünschter Coach", s(z.wunsch_coach)],
          ["Nachweis hochgeladen", z.nachweis_pfad ? "Ja" : "Nein"],
          ["Anliegen", s(z.anliegen)],
        ]}
      />
    </VerwaltungRahmen>
  );
}
