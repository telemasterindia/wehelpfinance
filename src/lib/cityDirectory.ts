// lib/cityDirectory.ts
//
// Sprint H.1 — single canonical inventory of every live
// /debt-settlement/{city} page, merging the two existing city data
// sources (src/lib/cityData.ts's 21 pages and src/lib/cityGuideData.ts's
// 5 newer pages — see that file's header comment for why they're
// separate) into one list.
//
// This does NOT replace either source and does NOT change any city
// page's content, architecture, or data. It exists purely to drive
// discoverability surfaces — the city directory hub, state-page city
// links, and city-to-city cross-links — from one place, so a future
// city addition to either source is automatically picked up everywhere
// instead of requiring a second or third hand-maintained city list that
// can drift out of sync with the real, live pages (see Sprint H.1's
// "single source of truth" requirement).

import { CITIES } from "@/lib/cityData";
import { CITY_GUIDES } from "@/lib/cityGuideData";
import { getStateData } from "@/lib/stateData";

export type CityDirectoryEntry = {
  slug: string;
  city: string;
  state: string;
  stateAbbr: string;
  /** Slug of a real /debt-relief/{state} (and /personal-loans/{state},
   *  /tax-relief/{state}) page, or null when no such page exists for
   *  this city's state. Derived from the state's full name rather than
   *  hand-mapped, so it can never point at a URL that doesn't exist. */
  statePageSlug: string | null;
};

function slugifyState(state: string): string {
  return state.toLowerCase().replace(/\s+/g, "-");
}

function resolveStatePageSlug(state: string): string | null {
  const slug = slugifyState(state);
  return getStateData(slug) ? slug : null;
}

export const ALL_CITIES_DIRECTORY: CityDirectoryEntry[] = [
  ...Object.values(CITIES).map((c) => ({
    slug: c.slug,
    city: c.city,
    state: c.state,
    stateAbbr: c.stateAbbr,
    statePageSlug: resolveStatePageSlug(c.state),
  })),
  ...Object.values(CITY_GUIDES).map((c) => ({
    slug: c.slug,
    city: c.city,
    state: c.state,
    stateAbbr: c.stateAbbr,
    statePageSlug: resolveStatePageSlug(c.state),
  })),
].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city));

export type CityStateGroup = {
  state: string;
  stateAbbr: string;
  statePageSlug: string | null;
  cities: CityDirectoryEntry[];
};

export const CITIES_BY_STATE: CityStateGroup[] = (() => {
  const byState = new Map<string, CityStateGroup>();
  for (const entry of ALL_CITIES_DIRECTORY) {
    const group = byState.get(entry.state);
    if (group) {
      group.cities.push(entry);
    } else {
      byState.set(entry.state, {
        state: entry.state,
        stateAbbr: entry.stateAbbr,
        statePageSlug: entry.statePageSlug,
        cities: [entry],
      });
    }
  }
  return Array.from(byState.values()).sort((a, b) => a.state.localeCompare(b.state));
})();

export const TOTAL_CITY_COUNT = ALL_CITIES_DIRECTORY.length;

/** Other live city pages in the same state as `slug`, excluding itself —
 *  a sensible, geographically-relevant cross-link (e.g. Miami → Tampa,
 *  Orlando) rather than a mechanical link to every other city on the
 *  site. Returns an empty array for the many cities that are the only
 *  live page in their state — that's correct, not a bug. */
export function getSameStateCities(slug: string, limit = 6): CityDirectoryEntry[] {
  const current = ALL_CITIES_DIRECTORY.find((c) => c.slug === slug);
  if (!current) return [];
  return ALL_CITIES_DIRECTORY.filter((c) => c.slug !== slug && c.state === current.state).slice(0, limit);
}

/** Live city pages that belong to a given /{vertical}/{state} page, for
 *  linking "relevant cities" from a state page. */
export function getCitiesForStatePage(statePageSlug: string): CityDirectoryEntry[] {
  return ALL_CITIES_DIRECTORY.filter((c) => c.statePageSlug === statePageSlug);
}
