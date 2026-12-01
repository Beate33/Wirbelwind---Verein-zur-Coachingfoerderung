import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

export const Route = createFileRoute("/login")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Vorstand-Anmeldung – Wirbelwind" },
      { name: "description", content: "Anmeldung für den Vorstand von Wirbelwind zur internen Spendenverwaltung." },
      { property: "og:title", content: "Vorstand-Anmeldung – Wirbelwind" },
      { property: "og:description", content: "Interner Bereich des Vereins Wirbelwind." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [meldung, setMeldung] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setLaedt(true);
    setMeldung(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: passwort });
    setLaedt(false);
    if (error) return setMeldung("Anmeldung fehlgeschlagen – bitte E-Mail und Passwort prüfen.");
    navigate({ to: "/verwaltung" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={absenden} className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-8 shadow-sm">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoAsset.url} alt="Wirbelwind Logo" className="size-10 rounded-full object-cover" />
          <span className="font-display text-lg">Wirbelwind · Vorstand</span>
        </Link>
        <h1 className="font-display text-2xl">Anmelden</h1>
        <label className="block text-sm">
          E-Mail
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          Passwort
          <input type="password" required minLength={8} value={passwort} onChange={(e) => setPasswort(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2" />
        </label>
        {meldung && <p className="text-sm text-muted-foreground">{meldung}</p>}
        <button disabled={laedt} className="w-full rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60">
          {laedt ? "Einen Moment …" : "Anmelden"}
        </button>
        <p className="text-center text-xs text-muted-foreground">Zugänge werden ausschließlich vom Vorstand vergeben.</p>
      </form>
    </div>
  );
}
