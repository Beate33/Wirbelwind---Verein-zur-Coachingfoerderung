import { useEffect, useRef, useState } from "react";
import { FOKUS_LABEL, type Coach } from "@/data/coaches";

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

type LeafletModule = typeof import("leaflet");

/**
 * Deutschland-Karte mit einem Pin pro Coach (OpenStreetMap-Kartenkacheln).
 * Leaflet ist eine Browser-Bibliothek und wird erst nach dem Rendern
 * dynamisch geladen, damit der Server-Aufbau nicht daran scheitert.
 */
export function CoachMap({ coaches, onAnfrage }: { coaches: Coach[]; onAnfrage?: (c: Coach) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [bereit, setBereit] = useState(false);

  useEffect(() => {
    let karte: import("leaflet").Map | null = null;
    let abgebrochen = false;

    (async () => {
      try {
        await import("leaflet/dist/leaflet.css");
        const L: LeafletModule = (await import("leaflet")).default;
        if (abgebrochen || !containerRef.current) return;

        karte = L.map(containerRef.current, {
          scrollWheelZoom: false,
          attributionControl: true,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 18,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(karte);

        for (const coach of coaches) {
          const icon = L.divIcon({
            className: "",
            html: `<span style="display:block;width:20px;height:20px;border-radius:9999px;background:oklch(0.6 0.115 235);border:3px solid white;box-shadow:0 2px 8px rgba(15,40,70,.35)"></span>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
            popupAnchor: [0, -12],
          });
          L.marker([coach.lat, coach.lng], { icon })
            .addTo(karte)
            .bindPopup(() => {
              const el = document.createElement("div");
              el.innerHTML =
                `<strong style="font-size:14px">${esc(coach.name)}</strong><br/>` +
                `<span style="color:#5b6b7c;font-size:12px">${esc(coach.ort ?? "")}</span><br/>` +
                `<span style="font-size:12px">${coach.fokus.map((f) => FOKUS_LABEL[f]).join(" · ")}</span><br/>`;
              const btn = document.createElement("button");
              btn.type = "button";
              btn.textContent = "Anfrage senden";
              btn.style.cssText = "margin-top:8px;border-radius:9999px;background:oklch(0.6 0.115 235);color:white;padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer";
              btn.onclick = () => onAnfrage?.(coach);
              el.appendChild(btn);
              return el;
            });
        }

        if (coaches.length > 0) {
          karte.fitBounds(
            L.latLngBounds(coaches.map((c) => [c.lat, c.lng] as [number, number])),
            { padding: [40, 40], maxZoom: 11 },
          );
        } else {
          karte.setView([51.16, 10.45], 6);
        }

        setBereit(true);
      } catch (fehler) {
        console.error("Karte konnte nicht geladen werden:", fehler);
      }
    })();

    return () => {
      abgebrochen = true;
      karte?.remove();
    };
  }, [coaches, onAnfrage]);

  return (
    <div className="relative isolate z-0 overflow-hidden rounded-2xl bg-mist-deep/60 ring-1 ring-black/5">
      <div
        ref={containerRef}
        className="h-[420px] w-full md:h-[520px]"
        aria-label="Karte mit den Coaches des Vereins"
      />
      {!bereit && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <p className="rounded-full bg-mist/90 px-4 py-2 text-xs text-slate-soft ring-1 ring-black/5">
            Karte wird geladen …
          </p>
        </div>
      )}
    </div>
  );
}
