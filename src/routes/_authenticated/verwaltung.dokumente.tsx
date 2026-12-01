import { createFileRoute } from "@tanstack/react-router";
import { VerwaltungRahmen } from "@/components/verwaltung-rahmen";
import satzungAsset from "@/assets/satzung.pdf.asset.json";
import aenderungAsset from "@/assets/satzungsaenderung.pdf.asset.json";
import beitragsordnungAsset from "@/assets/beitragsordnung.pdf.asset.json";

export const Route = createFileRoute("/_authenticated/verwaltung/dokumente")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Vereinsdokumente – Wirbelwind Vorstand" },
      { name: "description", content: "Interne Ablage der unterschriebenen Vereinsdokumente." },
      { property: "og:title", content: "Vereinsdokumente – Wirbelwind Vorstand" },
      { property: "og:description", content: "Interner Bereich für den Vorstand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Dokumente,
});

const DOKS = [
  { titel: "Satzung", info: "Grundordnung des Vereins (unterschriebenes Original)", url: satzungAsset.url },
  { titel: "Satzungsänderung", info: "Aktueller Beschluss", url: aenderungAsset.url },
  { titel: "Beitragsordnung", info: "Beiträge & Ermäßigungen", url: beitragsordnungAsset.url },
];

function Dokumente() {
  const { istVorstand, email } = Route.useRouteContext();
  return (
    <VerwaltungRahmen istVorstand={istVorstand} email={email}>
      <h1 className="font-display text-3xl">Vereinsdokumente</h1>
      <p className="mt-2 text-muted-foreground">Nur für den Vorstand. Auf Anfrage per E-Mail kannst du sie an Mitglieder oder Interessierte weitergeben.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {DOKS.map((d) => (
          <li key={d.titel}>
            <a href={d.url} target="_blank" rel="noopener noreferrer" className="block rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">PDF</span>
              <span className="mt-4 block font-medium">{d.titel}</span>
              <span className="block text-sm text-muted-foreground">{d.info}</span>
            </a>
          </li>
        ))}
      </ul>
    </VerwaltungRahmen>
  );
}
