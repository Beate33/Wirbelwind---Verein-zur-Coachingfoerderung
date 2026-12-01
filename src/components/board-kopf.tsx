import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

export function BoardKopf({ titel }: { titel: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function abmelden() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="border-b border-slate-ink/10 bg-mist">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoAsset.url} alt="Wirbelwind Logo" className="size-10 rounded-full bg-white object-cover ring-1 ring-black/5" />
          <div className="leading-none">
            <p className="font-display text-lg font-semibold">Wirbelwind</p>
            <p className="mt-1 text-xs text-slate-soft">{titel}</p>
          </div>
        </Link>
        <button onClick={abmelden} className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-slate-ink/15 hover:ring-slate-ink/40">
          Abmelden
        </button>
      </div>
    </header>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  eingegangen: "Eingegangen",
  bewilligt: "Bewilligt",
  abgelehnt: "Abgelehnt",
  eingereicht: "Eingereicht",
  freigegeben: "Freigegeben",
  ueberwiesen: "Überwiesen",
};

export function StatusBadge({ status }: { status: string }) {
  const farbe =
    status === "bewilligt" || status === "ueberwiesen"
      ? "bg-leaf/20 text-leaf-deep"
      : status === "abgelehnt"
        ? "bg-slate-ink/10 text-slate-soft"
        : status === "freigegeben"
          ? "bg-brand/15 text-brand-deep"
          : "bg-mist-deep text-slate-ink";
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${farbe}`}>{STATUS_LABEL[status] ?? status}</span>;
}
