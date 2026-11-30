# 🎅 Santa Tracker — santa.patmac.ca

A bubbly, fully static Santa tracker: countdown to takeoff, live sleigh map, and
"how long until Santa reaches your town".

**Stack:** Next.js 16 (App Router, Cache Components, React Compiler), TypeScript,
Tailwind v4, Biome, TanStack Query, MapLibre GL + OpenFreeMap tiles (free, no key).

## How it works
- Santa's route is a pure function of the clock (`src/lib/santa.ts`): he reaches
  every longitude at about local midnight on Dec 24–25, so there's no backend or DB.
- Address autocomplete: `useQuery` → server action `searchPlacesAction` →
  cached (`"use cache"`, weeks) geocoder call.
- "Use my location": `useMutation` → server action `locateHomeAction` (reverse geocode).
- Your home is stored in `localStorage` only.
- "Preview Santa's flight" plays the whole night in ~2 minutes.

## Geocoding
Free by default via [Photon](https://photon.komoot.io) (OpenStreetMap, no key).
Set `GEOAPIFY_API_KEY` to switch to Geoapify (3,000 free requests/day).

## Scripts
```bash
bun install
bun run dev        # copies the MapLibre worker to /public, then next dev
bun run build
bun run lint       # biome check
bun run typecheck
```
