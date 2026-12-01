import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { sendeCoachAnfrage } from "@/lib/coach-kontakt.functions";
import type { Coach } from "@/data/coaches";

const feld = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm";

export function CoachAnfrageDialog({ coach, onClose }: { coach: Coach | null; onClose: () => void }) {
  const senden = useServerFn(sendeCoachAnfrage);
  const [status, setStatus] = useState<"offen" | "sendet" | "fertig">("offen");
  const [fehler, setFehler] = useState<string | null>(null);

  async function absenden(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!coach) return;
    const f = new FormData(e.currentTarget);
    setStatus("sendet"); setFehler(null);
    try {
      const r = await senden({ data: {
        lat: coach.lat, lng: coach.lng,
        name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""),
        telefon: String(f.get("telefon") ?? ""), nachricht: String(f.get("nachricht") ?? ""),
        datenschutz: f.get("datenschutz") === "on" ? true : (false as unknown as true),
        website: String(f.get("website") ?? ""),
      } });
      if (r.ok) setStatus("fertig"); else { setFehler(r.fehler); setStatus("offen"); }
    } catch {
      setFehler("Bitte prüfe deine Angaben (Nachricht mind. 10 Zeichen, Datenschutz bestätigt)."); setStatus("offen");
    }
  }

  return (
    <Dialog open={!!coach} onOpenChange={(o) => { if (!o) { onClose(); setStatus("offen"); setFehler(null); } }}>
      <DialogContent className="z-[1100] max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Anfrage an {coach?.name}</DialogTitle>
          <DialogDescription>
            Deine Nachricht geht direkt per E-Mail an {coach?.name}. Die Antwort kommt dann persönlich zu dir.
          </DialogDescription>
        </DialogHeader>
        {status === "fertig" ? (
          <div className="rounded-2xl bg-leaf/15 p-5 text-sm">
            <p className="font-semibold">Danke, deine Anfrage ist unterwegs!</p>
            <p className="mt-1 text-slate-soft">{coach?.name} meldet sich bei dir unter der angegebenen E-Mail-Adresse.</p>
          </div>
        ) : (
          <form onSubmit={absenden} className="space-y-3">
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <label className="block text-sm">Dein Name<input name="name" required maxLength={200} className={feld} /></label>
            <label className="block text-sm">E-Mail<input name="email" type="email" required maxLength={255} className={feld} /></label>
            <label className="block text-sm">Telefon (optional)<input name="telefon" maxLength={40} className={feld} /></label>
            <label className="block text-sm">Worum geht es?<textarea name="nachricht" required minLength={10} maxLength={3000} rows={5} className={feld} /></label>
            <label className="flex items-start gap-2 text-xs text-slate-soft">
              <input type="checkbox" name="datenschutz" required className="mt-0.5" />
              <span>Ich bin einverstanden, dass meine Angaben an die Coachin bzw. den Coach und zur Info an den Verein weitergegeben werden. Mehr in der <Link to="/datenschutz" className="underline">Datenschutzerklärung</Link>.</span>
            </label>
            {fehler && <p className="text-sm text-destructive">{fehler}</p>}
            <button disabled={status === "sendet"} className="w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {status === "sendet" ? "Wird gesendet …" : "Anfrage senden"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
