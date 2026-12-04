import { useEffect, useState, type ReactNode } from "react";

// Schutz vor Spam-Bots: Die Adresse steht nicht als Ganzes im Quelltext,
// sondern wird erst im Browser des Besuchers zusammengesetzt.
const TEILE = ["post", "wirbelwind-verein.de"];

export function emailAdresse() {
  return TEILE.join(String.fromCharCode(64));
}

export function EmailLink({ className, betreff, children }: { className?: string; betreff?: string; children?: ReactNode }) {
  const [adresse, setAdresse] = useState<string | null>(null);

  useEffect(() => {
    setAdresse(emailAdresse());
  }, []);

  if (!adresse) {
    return <span className={className}>{children ?? "post (at) wirbelwind-verein.de"}</span>;
  }

  const href = `mailto:${adresse}${betreff ? `?subject=${encodeURIComponent(betreff)}` : ""}`;
  return (
    <a href={href} className={className}>
      {children ?? adresse}
    </a>
  );
}
