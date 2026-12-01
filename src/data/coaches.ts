import { supabase } from "@/integrations/supabase/client";

export type Fokus = "coaching" | "reflexintegration";
export interface Coach {
  name: string;
  ort: string | null;
  lat: number;
  lng: number;
  fokus: Fokus[];
  website: string | null;
}

export const FOKUS_LABEL: Record<Fokus, string> = {
  coaching: "Kinder- und Jugendcoach",
  reflexintegration: "Reflex-Integrationstrainer:in",
};

/** Lädt nur die vom Vorstand freigegebenen Coaches mit den Angaben, die sie selbst freigegeben haben. */
export async function ladeCoaches(): Promise<Coach[]> {
  const { data, error } = await supabase.rpc("oeffentliche_coaches");
  if (error) throw error;
  return (data ?? []).map((c) => ({
    name: c.name, ort: c.ort, lat: c.lat, lng: c.lng, website: c.website,
    fokus: [c.kinder_jugendcoach && "coaching", c.reflexintegration && "reflexintegration"].filter(Boolean) as Fokus[],
  }));
}
