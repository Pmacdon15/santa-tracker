import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Place } from "./places";

/**
 * Free geocoding.
 *
 * - With GEOAPIFY_API_KEY set, uses Geoapify (3,000 free requests/day, then cheap).
 * - Without it, uses Photon by Komoot (free, no key, OpenStreetMap data).
 *
 * Results are cached across requests with "use cache", so the same typed text
 * or the same spot only hits the provider once.
 */

const USER_AGENT = "SantaTracker/1.0 (https://santa.patmac.ca)";

function key() {
  return process.env.GEOAPIFY_API_KEY || null;
}

function join(...parts: (string | undefined | null)[]) {
  return [
    ...new Set(parts.filter((p): p is string => Boolean(p?.trim()))),
  ].join(", ");
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`Geocoder responded ${res.status}`);
  return res.json() as Promise<T>;
}

// ---- Photon (komoot) ----------------------------------------------------

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    osm_type?: string;
    name?: string;
    housenumber?: string;
    street?: string;
    city?: string;
    town?: string;
    village?: string;
    district?: string;
    county?: string;
    state?: string;
    country?: string;
  };
};

function fromPhoton(f: PhotonFeature): Place {
  const p = f.properties;
  const [lng, lat] = f.geometry.coordinates;
  const street = p.street
    ? join(p.housenumber, p.street).replace(", ", " ")
    : "";
  const city =
    p.city || p.town || p.village || p.district || p.county || p.name;
  const label = street || p.name || city || "Somewhere lovely";
  return {
    id: `osm:${p.osm_type ?? "x"}${p.osm_id ?? `${lat},${lng}`}`,
    label,
    detail: join(label === city ? null : city, p.state, p.country),
    city: city || p.state || p.country || "your town",
    lat,
    lng,
  };
}

// ---- Geoapify ------------------------------------------------------------

type GeoapifyResult = {
  place_id: string;
  lat: number;
  lon: number;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  country?: string;
};

function fromGeoapify(r: GeoapifyResult): Place {
  const city = r.city || r.town || r.village || r.county;
  return {
    id: `geoapify:${r.place_id}`,
    label: r.address_line1 || city || "Somewhere lovely",
    detail: r.address_line2 || join(r.state, r.country),
    city: city || r.state || r.country || "your town",
    lat: r.lat,
    lng: r.lon,
  };
}

// ---- Public, cached API --------------------------------------------------

export async function searchPlaces(query: string): Promise<Place[]> {
  "use cache";
  cacheLife("weeks");
  cacheTag("places");

  const apiKey = key();
  if (apiKey) {
    const url = new URL("https://api.geoapify.com/v1/geocode/autocomplete");
    url.searchParams.set("text", query);
    url.searchParams.set("limit", "6");
    url.searchParams.set("format", "json");
    url.searchParams.set("apiKey", apiKey);
    const data = await getJson<{ results?: GeoapifyResult[] }>(url.toString());
    return (data.results ?? []).map(fromGeoapify);
  }

  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "6");
  url.searchParams.set("lang", "en");
  const data = await getJson<{ features?: PhotonFeature[] }>(url.toString());
  return (data.features ?? []).map(fromPhoton);
}

export async function reversePlace(
  lat: number,
  lng: number,
): Promise<Place | null> {
  "use cache";
  cacheLife("weeks");
  cacheTag("places");

  const apiKey = key();
  if (apiKey) {
    const url = new URL("https://api.geoapify.com/v1/geocode/reverse");
    url.searchParams.set("lat", String(lat));
    url.searchParams.set("lon", String(lng));
    url.searchParams.set("format", "json");
    url.searchParams.set("apiKey", apiKey);
    const data = await getJson<{ results?: GeoapifyResult[] }>(url.toString());
    const first = data.results?.[0];
    return first ? fromGeoapify(first) : null;
  }

  const url = new URL("https://photon.komoot.io/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("lang", "en");
  const data = await getJson<{ features?: PhotonFeature[] }>(url.toString());
  const first = data.features?.[0];
  return first ? fromPhoton(first) : null;
}
