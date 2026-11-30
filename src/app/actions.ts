"use server";

import { reversePlace, searchPlaces } from "@/lib/geocode";
import {
  MAX_QUERY_LENGTH,
  MIN_QUERY_LENGTH,
  normalizeQuery,
  type Place,
} from "@/lib/places";

/** Address autocomplete. Called from TanStack Query's useQuery. */
export async function searchPlacesAction(query: unknown): Promise<Place[]> {
  if (typeof query !== "string" || query.length > MAX_QUERY_LENGTH * 2) {
    return [];
  }
  const q = normalizeQuery(query);
  if (q.length < MIN_QUERY_LENGTH) return [];
  try {
    return await searchPlaces(q);
  } catch (error) {
    console.error("searchPlacesAction", error);
    throw new Error("Santa's map elves couldn't search right now. Try again!");
  }
}

/**
 * Turn the device's location into a named place. Called from useMutation.
 * Coordinates are rounded to ~100 m before they leave the server, which is
 * plenty for "how long until Santa reaches your town" and shares less.
 */
export async function locateHomeAction(input: unknown): Promise<Place> {
  const { lat, lng } = (input ?? {}) as { lat?: unknown; lng?: unknown };
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    throw new Error("That location doesn't look quite right.");
  }
  const rLat = Math.round(lat * 1000) / 1000;
  const rLng = Math.round(lng * 1000) / 1000;

  let place: Place | null = null;
  try {
    place = await reversePlace(rLat, rLng);
  } catch (error) {
    console.error("locateHomeAction", error);
  }

  // Even if the geocoder is down, Santa still knows where to go.
  return {
    ...(place ?? {
      id: `gps:${rLat},${rLng}`,
      label: "Your cozy home",
      detail: `${rLat.toFixed(3)}, ${rLng.toFixed(3)}`,
      city: "your town",
    }),
    lat: rLat,
    lng: rLng,
  };
}
