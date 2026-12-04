import { useEffect, useState } from "react";

export type Item = {
  id: number;
  room: number;
  year: number;
  continent: number;
  lat: number;
  lon: number;
  future: boolean;
  category: string;
  city: string;
  title: string;
  text: string;
  metric: string;
  source: string;
};
export type MuseumData = {
  items: Item[];
  tours: { name: string; steps: number[] }[];
  staticMode: boolean;
};
export type Translate = (s: string) => string;
export const era = (e: Item) =>
  e.future
    ? "Futur imaginé|Imagined future"
    : "Fait documenté|Documented history";

async function json(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(7000)]),
  });
  if (!response.ok) throw new Error(url);
  const list = await response.json();
  if (!Array.isArray(list)) throw new Error(url);
  return list;
}

export async function loadMuseum(signal: AbortSignal): Promise<MuseumData> {
  async function read(staticMode: boolean) {
    const [items, tours] = await Promise.all([
      json(staticMode ? "/catalogue.json" : "/api/salles", signal),
      json(staticMode ? "/parcours.json" : "/api/parcours", signal),
    ]);
    if (
      items.length !== 18 ||
      tours.length !== 4 ||
      items.some(
        (e, i) =>
          e.id !== i ||
          e.room !== Math.floor(i / 2) ||
          e.future !== Boolean(i % 2) ||
          !Number.isInteger(e.continent) ||
          ![e.year, e.lat, e.lon].every(Number.isFinite) ||
          ![e.city, e.text, e.title, e.category, e.metric, e.source].every(
            (v) => typeof v === "string",
          ),
      ) ||
      tours.some(
        (t) =>
          typeof t.name !== "string" ||
          !Array.isArray(t.steps) ||
          !t.steps.length ||
          t.steps.some((id: number) => !Number.isInteger(id) || !items[id]),
      )
    )
      throw new Error("Catalogue invalide");
    return { items, tours, staticMode };
  }
  try {
    return await read(false);
  } catch (error) {
    if (signal.aborted) throw error;
    return read(true);
  }
}

// Repli uniquement lorsque le service D est absent ou indisponible.
function offline(items: Item[], query: string) {
  const params = new URLSearchParams(query);
  const term = (params.get("q") ?? "").toLowerCase();
  const rows = items.filter(
    (e) =>
      (["room", "year", "continent"] as const).every(
        (k) => !params.has(k) || String(e[k]) === params.get(k),
      ) &&
      (!params.has("period") || String(+e.future) === params.get("period")) &&
      [e.category, e.city, e.title, e.text, e.metric, String(e.year)].some(
        (v) => v.toLowerCase().includes(term),
      ),
  );
  return params.has("sort") ? rows.sort((a, b) => a.year - b.year) : rows;
}

export function useResults(data: MuseumData, query: string | null) {
  const [state, set] = useState<{
    key: string;
    rows: Item[];
    failed: boolean;
  } | null>(null);
  useEffect(() => {
    if (query === null || data.staticMode) return;
    const abort = new AbortController();
    const search = new URLSearchParams(query).has("q");
    const timer = setTimeout(
      async () => {
        try {
          const list = await json(
            (search ? "/api/recherche?" : "/api/salles?") + query,
            abort.signal,
          );
          const rows = list.map((e) => {
            if (!Number.isInteger(e.id) || !data.items[e.id])
              throw new Error("Pièce inconnue");
            return data.items[e.id];
          });
          if (!abort.signal.aborted) set({ key: query, rows, failed: false });
        } catch {
          if (!abort.signal.aborted)
            set({ key: query, rows: offline(data.items, query), failed: true });
        }
      },
      search ? 180 : 0,
    );
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [data, query]);
  if (query === null) return { rows: [], loading: false, failed: false };
  if (data.staticMode)
    return { rows: offline(data.items, query), loading: false, failed: false };
  return state?.key === query
    ? { ...state, loading: false }
    : { rows: [], loading: true, failed: false };
}
