import { createFileRoute } from "@tanstack/react-router";
import { FormularHeader } from "@/components/formular-teile";
import workshopCover from "@/assets/workshop-cover.png";
import praesiAsset from "@/assets/workshop-praesentation.pdf.asset.json";
import konzeptAsset from "@/assets/workshop-konzept.pdf.asset.json";
import fazitAsset from "@/assets/fazitbogen.pdf.asset.json";

const TITEL = "Kostenloses Workshop-Material – Wirbelwind";
const TEXT = "Workshop „Wer steuert eigentlich wen?“: Präsentation, Konzept und Fazitbogen kostenlos zum Herunterladen.";

export const Route = createFileRoute("/material")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITEL },
      { name: "description", content: TEXT },
      { property: "og:title", content: TITEL },
      { property: "og:description", content: TEXT },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Material,
});

function Material() {
  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased">
      <FormularHeader />
      <main>
      <section>
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-6 md:pt-10">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                Kostenloses Material
              </p>
              <h1 className="mt-4 text-balance font-display text-4xl leading-tight font-medium tracking-tight md:text-5xl">
                Workshop: Wer steuert eigentlich <span className="text-brand italic">wen?</span>
              </h1>
              <p className="mt-5 text-pretty text-slate-soft">
                Ein fertiges Workshop-Paket rund um Smartphone, Aufmerksamkeit und
                Selbstbestimmung – offen für alle Altersstufen und Gruppen, 90–120 Minuten. Frei
                für alle, die es nutzen möchten.
              </p>
            </div>
            <a
              href={praesiAsset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group lg:col-span-7"
            >
              <img
                src={workshopCover}
                alt="Titelfolie der Präsentation „Wer steuert eigentlich wen?“"
                loading="lazy"
                className="aspect-video w-full rounded-2xl object-cover shadow-xl ring-1 ring-black/5 transition-transform group-hover:-translate-y-1"
              />
            </a>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { t: "Präsentation", d: "26 Folien für den Beamer, Schritt für Schritt durch alle sieben Teile.", m: "PDF · 16:9", u: praesiAsset.url },
              { t: "Workshop-Konzept", d: "Der Leitfaden für Lehrkräfte und Coaches mit Ablauf, Fragen und Zeiten.", m: "PDF · 4 Seiten", u: konzeptAsset.url },
              { t: "Fazitbogen", d: "„Mein Handy und ich“ – das persönliche Arbeitsblatt zum Ausdrucken.", m: "PDF · 1 Seite", u: fazitAsset.url },
            ].map((k, i) => (
              <div key={k.t} className="flex flex-col rounded-3xl bg-mist/80 p-7 ring-1 ring-black/5">
                <p className={`font-display text-3xl font-medium ${i === 1 ? "text-leaf-deep" : "text-brand"}`}>0{i + 1}</p>
                <h3 className="mt-3 font-display text-xl font-medium">{k.t}</h3>
                <p className="mt-2 flex-1 text-sm text-pretty text-slate-soft">{k.d}</p>
                <p className="mt-4 text-xs text-slate-soft">{k.m}</p>
                <a
                  href={k.u}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 self-start rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-mist transition-colors hover:bg-brand-deep"
                >
                  Herunterladen
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      </main>
    </div>
  );
}
