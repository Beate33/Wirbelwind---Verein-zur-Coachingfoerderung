import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

export function VerwaltungRahmen({ istVorstand, email, children }: { istVorstand: boolean; email: string; children: ReactNode }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function abmelden() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src={logoAsset.url} alt="Wirbelwind Logo" className="size-9 rounded-full object-cover" />
            <span className="font-display text-lg">Wirbelwind · Vorstand</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link to="/verwaltung" activeOptions={{ exact: true }} activeProps={{ className: "font-semibold text-primary" }}>Spenden</Link>
            <Link to="/verwaltung/mitglieder" activeProps={{ className: "font-semibold text-primary" }}>Mitglieder</Link>
            <Link to="/verwaltung/foerderantraege" activeProps={{ className: "font-semibold text-primary" }}>Förderanträge</Link>
            <Link to="/verwaltung/einstellungen" activeProps={{ className: "font-semibold text-primary" }}>Vereinsdaten</Link>
            <Link to="/verwaltung/dokumente" activeProps={{ className: "font-semibold text-primary" }}>Dokumente</Link>
            <span className="hidden text-muted-foreground sm:inline">{email}</span>
            <button onClick={abmelden} className="rounded-full border border-border px-3 py-1">Abmelden</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        {istVorstand ? children : (
          <div className="rounded-2xl border border-border bg-card p-8">
            <h1 className="font-display text-2xl">Noch nicht freigeschaltet</h1>
            <p className="mt-2 text-muted-foreground">Dein Konto ist angelegt, hat aber noch keinen Zugriff auf den Vorstandsbereich. Bitte lass es für den Vorstand freischalten.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export const eingabeKlasse = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";
