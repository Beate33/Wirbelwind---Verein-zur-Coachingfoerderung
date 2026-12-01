import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BoardKopf, StatusBadge } from "@/components/board-kopf";
import { Feld, inputKlasse } from "@/components/formular-teile";
import { berechneZuschuss, euro, istGueltigeIban, normalisiereIban } from "@/lib/zuschuss";

export const Route = createFileRoute("/_authenticated/coach")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Coach-Bereich – Wirbelwind" },
      { name: "description", content: "Zuschüsse zu Coaching-Rechnungen beim Verein Wirbelwind einreichen." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Coach-Bereich – Wirbelwind" },
      { property: "og:description", content: "Zuschüsse zu Coaching-Rechnungen einreichen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CoachBereich,
});

function CoachBereich() {
  const { user } = Route.useRouteContext();
  const profil = useQuery({
    queryKey: ["coach_profil", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("coach_profile").select("*").eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased">
      <BoardKopf titel="Coach-Bereich" />
      <main className="mx-auto max-w-4xl space-y-12 px-6 py-10">
        <div>
          <h1 className="font-display text-4xl font-medium tracking-tight">Hallo{profil.data ? `, ${profil.data.vorname}` : ""}!</h1>
          <p className="mt-3 max-w-2xl text-slate-soft">
            Hier reichst du Rechnungen für Coachees mit bewilligtem Förderantrag ein. Wirbelwind überweist dir den Zuschuss
            direkt – deinem Coachee berechnest du nur noch den Eigenanteil.
          </p>
        </div>
        {profil.isLoading ? (
          <p className="text-slate-soft">Wird geladen …</p>
        ) : (
          <>
            {profil.data && !profil.data.freigeschaltet && (
              <p className="rounded-2xl bg-brand/10 p-5 text-sm text-brand-deep">
                Dein Zugang wartet auf die Freischaltung durch den Vorstand. Danach kannst du Rechnungen einreichen.
              </p>
            )}
            <ProfilFormular userId={user.id} email={user.email ?? ""} profil={profil.data ?? null} />
            {profil.data?.freigeschaltet && <Einreichen userId={user.id} />}
            {profil.data && <MeineEinreichungen userId={user.id} />}
          </>
        )}
      </main>
    </div>
  );
}

type Profil = { vorname: string; nachname: string; ort: string | null; kontoinhaber: string; iban: string } | null;

function ProfilFormular({ userId, email, profil }: { userId: string; email: string; profil: Profil }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ vorname: "", nachname: "", ort: "", kontoinhaber: "", iban: "" });
  const [meldung, setMeldung] = useState("");
  useEffect(() => {
    if (profil) setF({ vorname: profil.vorname, nachname: profil.nachname, ort: profil.ort ?? "", kontoinhaber: profil.kontoinhaber, iban: profil.iban });
  }, [profil]);

  async function speichern(e: React.FormEvent) {
    e.preventDefault();
    setMeldung("");
    if (!f.vorname.trim() || !f.nachname.trim() || !f.kontoinhaber.trim()) return setMeldung("Bitte fülle alle Pflichtfelder aus.");
    if (!istGueltigeIban(f.iban)) return setMeldung("Die IBAN scheint nicht zu stimmen.");
    const werte = { vorname: f.vorname.trim(), nachname: f.nachname.trim(), ort: f.ort.trim() || null, kontoinhaber: f.kontoinhaber.trim(), iban: normalisiereIban(f.iban) };
    const { error } = profil
      ? await supabase.from("coach_profile").update(werte).eq("user_id", userId)
      : await supabase.from("coach_profile").insert({ ...werte, user_id: userId, email });
    if (error) return setMeldung("Speichern hat nicht geklappt.");
    const bankGeaendert = profil && (normalisiereIban(profil.iban) !== werte.iban || profil.kontoinhaber !== werte.kontoinhaber);
    setMeldung(bankGeaendert ? "Gespeichert. Weil sich die Bankverbindung geändert hat, prüft der Vorstand deinen Zugang erneut." : "Gespeichert.");
    qc.invalidateQueries({ queryKey: ["coach_profil", userId] });
  }

  return (
    <section className="rounded-3xl bg-white/60 p-6 ring-1 ring-black/5 md:p-8">
      <h2 className="font-display text-2xl font-medium">{profil ? "Dein Profil" : "Profil anlegen"}</h2>
      <p className="mt-2 text-sm text-slate-soft">Auf dieses Konto überweist der Verein deine Zuschüsse.</p>
      <form onSubmit={speichern} className="mt-6 grid gap-5 md:grid-cols-2">
        <Feld id="vorname" label="Vorname" pflicht><input id="vorname" className={inputKlasse} value={f.vorname} onChange={(e) => setF({ ...f, vorname: e.target.value })} /></Feld>
        <Feld id="nachname" label="Nachname" pflicht><input id="nachname" className={inputKlasse} value={f.nachname} onChange={(e) => setF({ ...f, nachname: e.target.value })} /></Feld>
        <Feld id="ort" label="Ort / Praxis"><input id="ort" className={inputKlasse} value={f.ort} onChange={(e) => setF({ ...f, ort: e.target.value })} /></Feld>
        <Feld id="kontoinhaber" label="Kontoinhaber:in" pflicht><input id="kontoinhaber" className={inputKlasse} value={f.kontoinhaber} onChange={(e) => setF({ ...f, kontoinhaber: e.target.value })} /></Feld>
        <div className="md:col-span-2">
          <Feld id="iban" label="IBAN" pflicht><input id="iban" className={inputKlasse} value={f.iban} onChange={(e) => setF({ ...f, iban: e.target.value })} /></Feld>
        </div>
        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
          <button className="rounded-full bg-brand px-6 py-3 font-semibold text-mist hover:bg-brand-deep">Speichern</button>
          {meldung && <p className="text-sm text-brand-deep">{meldung}</p>}
        </div>
      </form>
    </section>
  );
}

function Einreichen({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const satz = useQuery({
    queryKey: ["zuschuss_satz"],
    queryFn: async () => (await supabase.from("einstellungen").select("zuschuss_satz").eq("id", 1).single()).data?.zuschuss_satz ?? 60,
  });
  const [f, setF] = useState({ aktenzeichen: "", rechnungsnummer: "", rechnungsdatum: "", betrag: "" });
  const [datei, setDatei] = useState<File | null>(null);
  const [meldung, setMeldung] = useState("");
  const [laedt, setLaedt] = useState(false);
  const betrag = Number(f.betrag.replace(",", "."));
  const vorschau = betrag > 0 && satz.data ? berechneZuschuss(betrag, Number(satz.data)) : null;

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setMeldung("");
    if (!/^WW-[A-Z0-9]{6}$/i.test(f.aktenzeichen.trim())) return setMeldung("Bitte gib das Aktenzeichen im Format WW-XXXXXX an.");
    if (!f.rechnungsnummer.trim() || !f.rechnungsdatum) return setMeldung("Bitte gib Rechnungsnummer und -datum an.");
    if (!(betrag > 0)) return setMeldung("Bitte gib den Rechnungsbetrag an.");
    if (!datei) return setMeldung("Bitte lade die Rechnung hoch.");
    if (datei.size > 10 * 1024 * 1024) return setMeldung("Die Datei darf höchstens 10 MB groß sein.");
    setLaedt(true);
    try {
      const endung = (datei.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
      const pfad = `rechnungen/${userId}/${crypto.randomUUID()}.${endung}`;
      const up = await supabase.storage.from("nachweise").upload(pfad, datei);
      if (up.error) throw new Error("Upload fehlgeschlagen.");
      const { error } = await supabase.from("zuschuss_einreichungen").insert({
        coach_id: userId,
        aktenzeichen: f.aktenzeichen.trim().toUpperCase(),
        rechnungsnummer: f.rechnungsnummer.trim(),
        rechnungsdatum: f.rechnungsdatum,
        rechnungsbetrag: betrag,
        rechnung_pfad: pfad,
      });
      if (error) {
        if (error.code === "23505") throw new Error("Diese Rechnungsnummer hast du schon eingereicht.");
        throw new Error(error.message.includes("Aktenzeichen") || error.message.includes("freigeschaltet") ? error.message : "Einreichen hat nicht geklappt.");
      }
      setF({ aktenzeichen: "", rechnungsnummer: "", rechnungsdatum: "", betrag: "" });
      setDatei(null);
      (document.getElementById("rechnung") as HTMLInputElement | null)?.value && ((document.getElementById("rechnung") as HTMLInputElement).value = "");
      setMeldung("Eingereicht – der Vorstand prüft deine Rechnung.");
      qc.invalidateQueries({ queryKey: ["einreichungen", userId] });
    } catch (err) {
      setMeldung(err instanceof Error ? err.message : "Einreichen hat nicht geklappt.");
    } finally {
      setLaedt(false);
    }
  }

  return (
    <section className="rounded-3xl bg-white/60 p-6 ring-1 ring-black/5 md:p-8">
      <h2 className="font-display text-2xl font-medium">Rechnung einreichen</h2>
      <p className="mt-2 text-sm text-slate-soft">
        Das Aktenzeichen bekommst du von deinem Coachee. Der Verein übernimmt {satz.data ? `${Number(satz.data)} %` : "…"} der Rechnung.
      </p>
      <form onSubmit={absenden} className="mt-6 grid gap-5 md:grid-cols-2">
        <Feld id="aktenzeichen" label="Aktenzeichen" pflicht><input id="aktenzeichen" placeholder="WW-…" className={inputKlasse} value={f.aktenzeichen} onChange={(e) => setF({ ...f, aktenzeichen: e.target.value })} /></Feld>
        <Feld id="rechnungsnummer" label="Rechnungsnummer" pflicht><input id="rechnungsnummer" className={inputKlasse} value={f.rechnungsnummer} onChange={(e) => setF({ ...f, rechnungsnummer: e.target.value })} /></Feld>
        <Feld id="rechnungsdatum" label="Rechnungsdatum" pflicht><input id="rechnungsdatum" type="date" className={inputKlasse} value={f.rechnungsdatum} onChange={(e) => setF({ ...f, rechnungsdatum: e.target.value })} /></Feld>
        <Feld id="betrag" label="Rechnungsbetrag gesamt (€)" pflicht><input id="betrag" inputMode="decimal" className={inputKlasse} value={f.betrag} onChange={(e) => setF({ ...f, betrag: e.target.value })} /></Feld>
        <div className="md:col-span-2">
          <Feld id="rechnung" label="Rechnung (PDF oder Foto)" pflicht hinweis="Höchstens 10 MB.">
            <input id="rechnung" type="file" accept=".pdf,image/*" className={inputKlasse} onChange={(e) => setDatei(e.target.files?.[0] ?? null)} />
          </Feld>
        </div>
        {vorschau && (
          <p className="rounded-xl bg-leaf/10 p-4 text-sm md:col-span-2">
            Zuschuss vom Verein: <strong>{euro(vorschau.zuschuss)}</strong> · Eigenanteil Coachee: <strong>{euro(vorschau.eigenanteil)}</strong>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
          <button disabled={laedt} className="rounded-full bg-brand px-6 py-3 font-semibold text-mist hover:bg-brand-deep disabled:opacity-60">
            {laedt ? "Wird eingereicht …" : "Einreichen"}
          </button>
          {meldung && <p className="text-sm text-brand-deep">{meldung}</p>}
        </div>
      </form>
    </section>
  );
}

function MeineEinreichungen({ userId }: { userId: string }) {
  const liste = useQuery({
    queryKey: ["einreichungen", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("zuschuss_einreichungen").select("*").eq("coach_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <section>
      <h2 className="font-display text-2xl font-medium">Deine Einreichungen</h2>
      {liste.data?.length === 0 && <p className="mt-3 text-sm text-slate-soft">Noch keine Einreichungen.</p>}
      <ul className="mt-4 divide-y divide-slate-ink/10">
        {liste.data?.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-semibold">Rechnung {e.rechnungsnummer} · {e.aktenzeichen}</p>
              <p className="text-sm text-slate-soft">
                {euro(Number(e.rechnungsbetrag))} gesamt · Zuschuss {euro(Number(e.zuschuss_betrag))}
                {e.notiz ? ` · ${e.notiz}` : ""}
              </p>
            </div>
            <StatusBadge status={e.status} />
          </li>
        ))}
      </ul>
    </section>
  );
}
