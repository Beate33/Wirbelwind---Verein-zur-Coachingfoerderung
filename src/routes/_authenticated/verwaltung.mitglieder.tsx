import { createFileRoute } from "@tanstack/react-router";
import { VerwaltungRahmen } from "@/components/verwaltung-rahmen";
import { AntragListe, janein } from "@/components/antrag-liste";
import { KartenFreigabe } from "@/components/karten-freigabe";

export const Route = createFileRoute("/_authenticated/verwaltung/mitglieder")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Mitglieder – Wirbelwind Vorstand" },
      { name: "description", content: "Interne Mitgliederverwaltung des Vereins Wirbelwind." },
      { property: "og:title", content: "Mitglieder – Wirbelwind Vorstand" },
      { property: "og:description", content: "Interner Bereich für den Vorstand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Mitglieder,
});

const STATUS = { eingegangen: "Eingegangen", aufgenommen: "Aufgenommen", abgelehnt: "Abgelehnt", ausgetreten: "Ausgetreten" };
const euro = (n: unknown) => (n == null ? "" : Number(n).toLocaleString("de-DE", { style: "currency", currency: "EUR" }));
const s = (v: unknown) => (v == null ? "" : String(v));

function Mitglieder() {
  const { istVorstand, email } = Route.useRouteContext();
  return (
    <VerwaltungRahmen istVorstand={istVorstand} email={email}>
      <AntragListe
        tabelle="mitgliedsantraege"
        titel="Mitglieder"
        untertitel="Eingegangene Mitgliedsanträge prüfen und Status pflegen."
        statusWerte={STATUS}
        aktiv={istVorstand}
        suchtext={(z) => `${s(z.vorname)} ${s(z.nachname)} ${s(z.ort)} ${s(z.email)}`}
        kurz={(z) => (
          <p className="font-medium">
            {s(z.vorname)} {s(z.nachname)}
            <span className="ml-2 text-sm font-normal text-muted-foreground">{s(z.ort)} · {euro(z.beitrag_jaehrlich)}/Jahr{z.trainer_eintrag_gewuenscht ? " · Coach/Trainer:in" : ""}</span>
          </p>
        )}
        details={(z) => [
          ["Name", `${s(z.vorname)} ${s(z.nachname)}`],
          ["Geburtsdatum", z.geburtsdatum ? new Date(s(z.geburtsdatum)).toLocaleDateString("de-DE") : ""],
          ["Anschrift", `${s(z.strasse)}\n${s(z.plz)} ${s(z.ort)}`],
          ["Kontakt", `${s(z.email)}${z.telefon ? `\n${s(z.telefon)}` : ""}`],
          ["Jahresbeitrag", euro(z.beitrag_jaehrlich)],
          ["SEPA-Mandat", z.sepa_erteilt ? `Ja – ${s(z.sepa_kontoinhaber)}, ${s(z.sepa_iban)}` : "Nein"],
          ["Coach-/Trainer:innen-Eintrag gewünscht", janein(z.trainer_eintrag_gewuenscht)],
          ["Qualifikation", [z.qualifikation_ipe && "Kinder- und Jugendcoach (IPE)", z.qualifikation_rit && "Reflex-Integrationstrainer:in (RIT)"].filter(Boolean).join(", ")],
          ["Nachweis", s(z.qualifikation_nachweis)],
          ["Karte gewünscht", janein(z.karte_sichtbar)],
          ["Auf Karte veröffentlicht", janein(z.karte_freigegeben)],
          ["Website", s(z.website)],
          ["Nachricht", s(z.nachricht)],
          ["Unterschrift (online)", `${s(z.unterschrift_name)}${z.erklaerung_ort ? `, ${s(z.erklaerung_ort)}` : ""}`],
        ]}
        extra={(z, aendern) => <KartenFreigabe z={z} aendern={aendern} />}
      />
    </VerwaltungRahmen>
  );
}
