import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/logo-wirbelwind.png.asset.json";

const LOGO = logoAsset.url;

export const inputKlasse =
  "w-full rounded-xl border-0 bg-mist px-4 py-3 text-sm ring-1 ring-slate-ink/15 transition-shadow placeholder:text-slate-soft/60 focus:ring-2 focus:ring-brand focus:outline-none";

export function FormularHeader() {
  return (
    <header className="relative z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={LOGO}
            alt="Wirbelwind Logo"
            className="size-11 rounded-full bg-white object-cover ring-1 ring-black/5"
          />
          <div className="leading-none">
            <p className="font-display text-xl font-semibold tracking-tight">Wirbelwind</p>
            <p className="mt-1 text-xs text-slate-soft">Verein für Coachingförderung</p>
          </div>
        </Link>
        <Link
          to="/"
          className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-slate-ink/15 transition-colors hover:ring-slate-ink/40"
        >
          Zurück zur Startseite
        </Link>
      </div>
    </header>
  );
}

export function Feld({
  id,
  label,
  pflicht,
  fehler,
  hinweis,
  children,
}: {
  id: string;
  label: string;
  pflicht?: boolean | undefined;
  fehler?: string | undefined;
  hinweis?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}{" "}
        {pflicht ? (
          <span className="text-brand">*</span>
        ) : (
          <span className="font-normal text-slate-soft">(optional)</span>
        )}
      </label>
      <div className="mt-2">{children}</div>
      {hinweis && !fehler && <p className="mt-2 text-xs text-slate-soft">{hinweis}</p>}
      {fehler && <p className="mt-2 text-xs text-brand-deep">{fehler}</p>}
    </div>
  );
}

export function Danke({
  titel,
  text,
}: {
  titel: string;
  text: string;
}) {
  return (
    <div className="mt-12 rounded-3xl bg-leaf/10 p-8 ring-1 ring-leaf/30 md:p-10">
      <div className="grid size-14 place-items-center rounded-2xl bg-leaf/15 font-display text-2xl font-semibold text-leaf-deep">
        ✓
      </div>
      <h2 className="mt-6 font-display text-2xl font-medium tracking-tight">{titel}</h2>
      <p className="mt-3 text-pretty text-slate-soft">{text}</p>
      <p className="mt-4 text-sm text-slate-soft">
        Fragen dazu? Schreib uns jederzeit an{" "}
        <a
          href="mailto:post@wirbelwind-verein.de"
          className="font-semibold text-brand-deep underline decoration-leaf/60 underline-offset-2 transition-colors hover:text-brand"
        >
          post@wirbelwind-verein.de
        </a>
        .
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 font-semibold text-mist transition-colors hover:bg-brand-deep"
      >
        Zur Startseite
      </Link>
    </div>
  );
}
