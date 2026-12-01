import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FormularHeader, Feld, inputKlasse } from "@/components/formular-teile";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Anmelden – Wirbelwind" },
      { name: "description", content: "Anmeldung für Coaches und Vorstand von Wirbelwind." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Anmelden – Wirbelwind" },
      { property: "og:description", content: "Anmeldung für Coaches und Vorstand von Wirbelwind." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [modus, setModus] = useState<"login" | "registrieren">("login");
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  const [meldung, setMeldung] = useState("");
  const [laedt, setLaedt] = useState(false);

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setMeldung("");
    if (passwort.length < 8) return setMeldung("Das Passwort braucht mindestens 8 Zeichen.");
    setLaedt(true);
    try {
      if (modus === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: passwort });
        if (error) throw error;
        const { data: user } = await supabase.auth.getUser();
        const { data: istAdmin } = await supabase.rpc("has_role", { _user_id: user.user!.id, _role: "admin" });
        void istAdmin;
        navigate({ to: "/coach" });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: passwort,
          options: { emailRedirectTo: `${window.location.origin}/coach` },
        });
        if (error) throw error;
        setMeldung("Fast geschafft: Bitte bestätige deine E-Mail-Adresse über den Link, den wir dir geschickt haben.");
      }
    } catch (err) {
      setMeldung(err instanceof Error && err.message.includes("Invalid login") ? "E-Mail oder Passwort stimmen nicht." : "Das hat nicht geklappt. Bitte prüfe deine Angaben.");
    } finally {
      setLaedt(false);
    }
  }

  return (
    <div className="min-h-screen bg-mist font-body text-slate-ink antialiased">
      <FormularHeader />
      <main className="mx-auto max-w-md px-6 pb-24 pt-8">
        <h1 className="font-display text-4xl font-medium tracking-tight">
          {modus === "login" ? "Anmelden" : "Als Coach registrieren"}
        </h1>
        <p className="mt-3 text-slate-soft">
          Für Coaches im Wirbelwind-Netzwerk und den Vorstand. Neue Coach-Zugänge schaltet der Vorstand frei.
        </p>
        <form onSubmit={absenden} className="mt-8 space-y-5">
          <Feld id="email" label="E-Mail" pflicht>
            <input id="email" type="email" autoComplete="email" className={inputKlasse} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Feld>
          <Feld id="passwort" label="Passwort" pflicht>
            <input id="passwort" type="password" autoComplete={modus === "login" ? "current-password" : "new-password"} className={inputKlasse} value={passwort} onChange={(e) => setPasswort(e.target.value)} />
          </Feld>
          {meldung && <p className="rounded-xl bg-brand/10 p-4 text-sm text-brand-deep">{meldung}</p>}
          <button disabled={laedt} className="w-full rounded-full bg-brand px-6 py-3 font-semibold text-mist hover:bg-brand-deep disabled:opacity-60">
            {laedt ? "Bitte warten …" : modus === "login" ? "Anmelden" : "Registrieren"}
          </button>
        </form>
      </main>
    </div>
  );
}
