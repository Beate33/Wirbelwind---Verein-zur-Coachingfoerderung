import { ChevronDown } from "lucide-react";

type Abschnitt = { titel: string; absatz: string[] };

const satzung: Abschnitt[] = [
  { titel: "§ 1 Name, Sitz, Geschäftsjahr", absatz: [
    "Der Verein führt den Namen „Wirbelwind – Verein für Coachingförderung (n.e.V.)“.",
    "Der Verein hat seinen Sitz in Melbeck.",
    "Das Geschäftsjahr ist das Kalenderjahr.",
  ] },
  { titel: "§ 2 Zweck des Vereins", absatz: [
    "Zweck des Vereins ist die Förderung von Chancengleichheit, Bildung und Persönlichkeitsentwicklung. Der Verein unterstützt gezielt Coaching nach der IPE-Methode für Kinder und Jugendliche aus Familien, die sich diese Angebote sonst nicht leisten könnten.",
    "Der Verein verfolgt diesen Zweck insbesondere durch: Bezuschussung von Coachingstunden für Kinder, Jugendliche und Familien in finanzieller Notlage; Öffentlichkeitsarbeit und Aufklärung über den Wert von Coaching als Beitrag zu emotionaler, sozialer und mentaler Stärke; Kooperation mit Bildungseinrichtungen, Coaches, Initiativen und Organisationen, die ähnliche Ziele verfolgen.",
    "Der Verein versteht Coaching als ressourcenorientierte, nicht-therapeutische Begleitung, die Potenzial sichtbar macht, Selbstvertrauen stärkt und gesunde Entwicklung unterstützt.",
  ] },
  { titel: "§ 3 Gemeinnützigkeit", absatz: [
    "Der Verein verfolgt ausschließlich und unmittelbar gemeinnützige Zwecke im Sinne des Abschnitts „steuerbegünstigte Zwecke“ der Abgabenordnung (§§ 51 ff. AO).",
    "Der Verein ist selbstlos tätig; er verfolgt nicht in erster Linie eigenwirtschaftliche Zwecke.",
    "Mittel des Vereins dürfen nur für die satzungsmäßigen Zwecke verwendet werden.",
    "Niemand darf durch Ausgaben, die dem Zweck des Vereins fremd sind, oder durch unverhältnismäßig hohe Vergütungen begünstigt werden.",
  ] },
  { titel: "§ 4 Mitgliedschaft – einschließlich Änderung vom 3. Oktober 2026", absatz: [
    "Mitglied kann jede natürliche oder juristische Person werden, die die Ziele des Vereins unterstützt.",
    "Über die Aufnahme entscheidet der Vorstand.",
    "Die Mitgliedschaft endet durch Austritt, Ausschluss oder Tod.",
    "Für eine Mitgliedschaft als Coach oder Trainer:in, die mit einer entsprechenden Qualifikation auf der Website des Vereins dargestellt werden soll, ist der Nachweis einer entsprechenden Ausbildung erforderlich.",
    "Als entsprechende Qualifikationen gelten insbesondere: die Ausbildung zum Kinder- und Jugendcoach (Nachweis nach IPE) und die Ausbildung zum Reflex-Integrationstrainer / zur Reflex-Integrationstrainerin (Nachweis nach RIT).",
    "Der Nachweis der jeweiligen Qualifikation ist dem Vorstand in geeigneter Form vorzulegen. Über die Anerkennung der Qualifikation entscheidet der Vorstand. Eine Mitgliedschaft als unterstützendes Mitglied bleibt davon unberührt.",
    "Die öffentliche Darstellung eines Mitglieds als qualifizierte:r Coach oder Trainer:in auf der Website des Vereins setzt die Anerkennung der entsprechenden Qualifikation durch den Vorstand sowie die ausdrückliche Zustimmung des Mitglieds zur Veröffentlichung voraus.",
  ] },
  { titel: "§ 5 Organe des Vereins", absatz: [
    "Organe des Vereins sind die Mitgliederversammlung und der Vorstand.",
  ] },
  { titel: "§ 6 Der Vorstand", absatz: [
    "Der Vorstand besteht mindestens aus zwei Personen: der/dem Vorsitzenden und der/dem stellvertretenden Vorsitzenden (optional: Kassenwart/in, Schriftführer/in).",
    "Der Vorstand führt die laufenden Geschäfte des Vereins.",
    "Er wird von der Mitgliederversammlung auf unbestimmte Zeit gewählt und bleibt bis zur Neuwahl im Amt.",
    "Jedes Vorstandsmitglied ist einzeln vertretungsberechtigt.",
  ] },
  { titel: "§ 7 Mitgliederversammlung", absatz: [
    "Die Mitgliederversammlung ist das oberste Organ des Vereins.",
    "Sie entscheidet insbesondere über: Wahl und Entlastung des Vorstands, Satzungsänderungen, Anträge und Auflösung des Vereins.",
    "Die Einladung erfolgt formlos (schriftlich, per E-Mail oder mündlich).",
  ] },
  { titel: "§ 8 Auflösung des Vereins", absatz: [
    "Bei Auflösung oder Aufhebung des Vereins oder bei Wegfall steuerbegünstigter Zwecke fällt das Vermögen des Vereins an eine gemeinnützige Organisation, die Zwecke im Bereich Bildung und Jugendförderung verfolgt.",
    "Die begünstigte Organisation wird von der Mitgliederversammlung bestimmt.",
  ] },
  { titel: "§ 9 Inkrafttreten", absatz: [
    "Diese Satzung tritt mit der Unterzeichnung durch die Gründungsmitglieder in Kraft.",
  ] },
];

const beitragsordnung: Abschnitt[] = [
  { titel: "§ 1 Beitragshöhe", absatz: [
    "Der Jahresbeitrag beträgt mindestens 36 € pro Kalenderjahr.",
    "Darüber hinaus dürfen Mitglieder ihren Jahresbeitrag frei wählen – jeder Betrag über dem Mindestbeitrag hilft dem Verein, weitere Coachings für Kinder, Jugendliche und Familien in finanziell schwierigen Lebenslagen zu ermöglichen.",
    "Der Beitrag ist eine Jahreszahlung und gilt jeweils für ein Kalenderjahr.",
  ] },
  { titel: "§ 2 Beitragsentlastung in Härtefällen", absatz: [
    "Wer den Mindestbeitrag nicht aufbringen kann, weil die eigene oder die familiäre finanzielle Situation es nicht zulässt, kann schriftlich (auch per E-Mail) einen Teil- oder Beitragsverzicht beantragen.",
    "Der Vorstand entscheidet über den Antrag und behandelt alle Angaben vertraulich. Kein Mensch soll wegen des Beitrags auf die Mitgliedschaft verzichten müssen.",
  ] },
  { titel: "§ 3 Zahlungsweise", absatz: [
    "Der Jahresbeitrag ist im Voraus zu zahlen – bei Eintritt in den Verein mit der Aufnahme, danach jeweils zum 1. Januar für das laufende Kalenderjahr.",
    "Die Zahlung kann per SEPA-Lastschrift oder per Überweisung auf das Vereinskonto erfolgen. Die Bankverbindung nennt der Verein mit der Aufnahmebestätigung.",
    "Bei Eintritt während des laufenden Kalenderjahres ist der volle Jahresbeitrag fällig.",
  ] },
  { titel: "§ 4 Ende der Beitragspflicht", absatz: [
    "Die Beitragspflicht endet mit Ablauf des Kalenderjahres, in dem die Mitgliedschaft endet. Bereits gezahlte Beiträge werden nicht zurückerstattet.",
  ] },
  { titel: "§ 5 Verwendung der Mittel", absatz: [
    "Die Mitgliedsbeiträge fließen vollständig in die Vereinsarbeit. Sie finanzieren die Zuschüsse zu Coachings sowie die laufenden Kosten des Vereins.",
    "Mitglieder und Vorstand erhalten für ihre Tätigkeit keine Vergütungen; erstattet werden lediglich nachgewiesene Auslagen.",
  ] },
  { titel: "§ 6 Inkrafttreten", absatz: [
    "Diese Beitragsordnung tritt mit Beschluss der Mitgliederversammlung in Kraft.",
    "Änderungen beschließt ebenfalls die Mitgliederversammlung.",
  ] },
];

function Lesetext({ abschnitte }: { abschnitte: Abschnitt[] }) {
  return <div className="space-y-6">{abschnitte.map((abschnitt) => (
    <section key={abschnitt.titel} className="space-y-3">
      <h4 className="font-semibold text-slate-ink">{abschnitt.titel}</h4>
      <ol className="list-decimal space-y-2 pl-5 marker:text-slate-soft">
        {abschnitt.absatz.map((text) => <li key={text} className="pl-1">{text}</li>)}
      </ol>
    </section>
  ))}</div>;
}

export function VereinsLesefassung() {
  return (
    <details className="group border-y border-slate-ink/10">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-sm font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
        Satzung inkl. Änderungen & Beitragsordnung lesen
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="space-y-8 pb-6 text-sm leading-relaxed text-slate-soft">
        <div className="space-y-2">
          <p>Lesefassung der Satzung mit der Änderung vom 3. Oktober 2026 und der Beitragsordnung (Stand: Oktober 2026). Unterschriften und persönliche Angaben sind nicht enthalten. Maßgeblich sind die beim Vorstand hinterlegten Originale.</p>
          <p>Die Ausbildungsbezeichnungen in § 4 sind redaktionell als Kinder- und Jugendcoach (IPE) und Reflex-Integrationstrainer:in (RIT) wiedergegeben; die Voraussetzungen bleiben unverändert.</p>
          <p>§ 3 beschreibt den satzungsmäßigen Zweck. Die steuerliche Anerkennung der Gemeinnützigkeit wird derzeit beantragt und ist damit nicht bestätigt.</p>
        </div>
        <div className="space-y-5">
          <h3 className="font-display text-2xl font-medium text-slate-ink">Satzung</h3>
          <Lesetext abschnitte={satzung} />
        </div>
        <div className="space-y-5 border-t border-slate-ink/10 pt-6">
          <h3 className="font-display text-2xl font-medium text-slate-ink">Beitragsordnung</h3>
          <Lesetext abschnitte={beitragsordnung} />
        </div>
        <p>Die Originale kannst du beim Vorstand einsehen oder per E-Mail an <a href="mailto:post@wirbelwind-verein.de?subject=Einsicht%20Vereinsdokumente" className="text-brand-deep underline underline-offset-2">post@wirbelwind-verein.de</a> anfragen.</p>
      </div>
    </details>
  );
}