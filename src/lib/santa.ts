/**
 * Santa's flight plan.
 *
 * Santa reaches every place at about local (solar) midnight on Christmas Eve,
 * so the time he passes a longitude is Dec 25 00:00 UTC minus longitude / 15
 * hours. That makes his whole route a pure function of the clock: no server,
 * no database, and every visitor sees the same Santa.
 */

import { TOTAL_TOWNS, TOWN_STEP, TOWNS_PER_SLICE } from "./town-index";

export type LngLat = [lng: number, lat: number];

export type Stop = {
  name: string;
  country: string;
  lat: number;
  lng: number;
};

export type TimedStop = Stop & { arrival: number };

const HOUR = 3_600_000;

/** Map projections stop at ~85°, so this is as far north as the map can show. */
export const NORTH_POLE: Stop = {
  name: "North Pole",
  country: "Santa's Workshop",
  lat: 82,
  lng: 25,
};

const CITIES: Stop[] = [
  { name: "Suva", country: "Fiji", lat: -18.14, lng: 178.44 },
  { name: "Wellington", country: "New Zealand", lat: -41.29, lng: 174.78 },
  { name: "Auckland", country: "New Zealand", lat: -36.85, lng: 174.76 },
  { name: "Christchurch", country: "New Zealand", lat: -43.53, lng: 172.64 },
  { name: "Port Vila", country: "Vanuatu", lat: -17.73, lng: 168.32 },
  { name: "Nouméa", country: "New Caledonia", lat: -22.27, lng: 166.46 },
  { name: "Petropavlovsk", country: "Russia", lat: 53.02, lng: 158.65 },
  { name: "Brisbane", country: "Australia", lat: -27.47, lng: 153.03 },
  { name: "Sydney", country: "Australia", lat: -33.87, lng: 151.21 },
  { name: "Magadan", country: "Russia", lat: 59.56, lng: 150.8 },
  {
    name: "Port Moresby",
    country: "Papua New Guinea",
    lat: -9.44,
    lng: 147.18,
  },
  { name: "Melbourne", country: "Australia", lat: -37.81, lng: 144.96 },
  { name: "Sapporo", country: "Japan", lat: 43.06, lng: 141.35 },
  { name: "Tokyo", country: "Japan", lat: 35.68, lng: 139.69 },
  { name: "Adelaide", country: "Australia", lat: -34.93, lng: 138.6 },
  { name: "Osaka", country: "Japan", lat: 34.69, lng: 135.5 },
  { name: "Vladivostok", country: "Russia", lat: 43.12, lng: 131.89 },
  { name: "Darwin", country: "Australia", lat: -12.46, lng: 130.84 },
  { name: "Seoul", country: "South Korea", lat: 37.57, lng: 126.98 },
  { name: "Taipei", country: "Taiwan", lat: 25.03, lng: 121.57 },
  { name: "Shanghai", country: "China", lat: 31.23, lng: 121.47 },
  { name: "Manila", country: "Philippines", lat: 14.6, lng: 120.98 },
  { name: "Beijing", country: "China", lat: 39.9, lng: 116.4 },
  { name: "Perth", country: "Australia", lat: -31.95, lng: 115.86 },
  { name: "Hong Kong", country: "China", lat: 22.32, lng: 114.17 },
  { name: "Ulaanbaatar", country: "Mongolia", lat: 47.89, lng: 106.91 },
  { name: "Jakarta", country: "Indonesia", lat: -6.21, lng: 106.85 },
  { name: "Hanoi", country: "Vietnam", lat: 21.03, lng: 105.85 },
  { name: "Singapore", country: "Singapore", lat: 1.35, lng: 103.82 },
  { name: "Kuala Lumpur", country: "Malaysia", lat: 3.14, lng: 101.69 },
  { name: "Bangkok", country: "Thailand", lat: 13.76, lng: 100.5 },
  { name: "Yangon", country: "Myanmar", lat: 16.84, lng: 96.17 },
  { name: "Dhaka", country: "Bangladesh", lat: 23.81, lng: 90.41 },
  { name: "Kolkata", country: "India", lat: 22.57, lng: 88.36 },
  { name: "Kathmandu", country: "Nepal", lat: 27.72, lng: 85.32 },
  { name: "Novosibirsk", country: "Russia", lat: 55.01, lng: 82.93 },
  { name: "Colombo", country: "Sri Lanka", lat: 6.93, lng: 79.86 },
  { name: "Delhi", country: "India", lat: 28.61, lng: 77.21 },
  { name: "Almaty", country: "Kazakhstan", lat: 43.24, lng: 76.89 },
  { name: "Mumbai", country: "India", lat: 19.08, lng: 72.88 },
  { name: "Tashkent", country: "Uzbekistan", lat: 41.3, lng: 69.24 },
  { name: "Kabul", country: "Afghanistan", lat: 34.56, lng: 69.21 },
  { name: "Karachi", country: "Pakistan", lat: 24.86, lng: 67.01 },
  { name: "Dubai", country: "UAE", lat: 25.2, lng: 55.27 },
  { name: "Tehran", country: "Iran", lat: 35.69, lng: 51.39 },
  { name: "Moscow", country: "Russia", lat: 55.76, lng: 37.62 },
  { name: "Nairobi", country: "Kenya", lat: -1.29, lng: 36.82 },
  { name: "Cairo", country: "Egypt", lat: 30.04, lng: 31.24 },
  { name: "Istanbul", country: "Türkiye", lat: 41.01, lng: 28.98 },
  { name: "Johannesburg", country: "South Africa", lat: -26.2, lng: 28.05 },
  { name: "Rovaniemi", country: "Finland", lat: 66.5, lng: 25.73 },
  { name: "Helsinki", country: "Finland", lat: 60.17, lng: 24.94 },
  { name: "Athens", country: "Greece", lat: 37.98, lng: 23.73 },
  { name: "Warsaw", country: "Poland", lat: 52.23, lng: 21.01 },
  { name: "Cape Town", country: "South Africa", lat: -33.92, lng: 18.42 },
  { name: "Stockholm", country: "Sweden", lat: 59.33, lng: 18.07 },
  { name: "Berlin", country: "Germany", lat: 52.52, lng: 13.4 },
  { name: "Rome", country: "Italy", lat: 41.9, lng: 12.5 },
  { name: "Oslo", country: "Norway", lat: 59.91, lng: 10.75 },
  { name: "Lagos", country: "Nigeria", lat: 6.52, lng: 3.38 },
  { name: "Paris", country: "France", lat: 48.86, lng: 2.35 },
  { name: "London", country: "United Kingdom", lat: 51.51, lng: -0.13 },
  { name: "Accra", country: "Ghana", lat: 5.6, lng: -0.19 },
  { name: "Madrid", country: "Spain", lat: 40.42, lng: -3.7 },
  { name: "Dublin", country: "Ireland", lat: 53.35, lng: -6.26 },
  { name: "Dakar", country: "Senegal", lat: 14.72, lng: -17.47 },
  { name: "Reykjavík", country: "Iceland", lat: 64.15, lng: -21.94 },
  { name: "Rio de Janeiro", country: "Brazil", lat: -22.91, lng: -43.17 },
  { name: "São Paulo", country: "Brazil", lat: -23.55, lng: -46.63 },
  { name: "Nuuk", country: "Greenland", lat: 64.18, lng: -51.72 },
  { name: "St. John's", country: "Canada", lat: 47.56, lng: -52.71 },
  { name: "Buenos Aires", country: "Argentina", lat: -34.6, lng: -58.38 },
  { name: "Halifax", country: "Canada", lat: 44.65, lng: -63.58 },
  { name: "Caracas", country: "Venezuela", lat: 10.48, lng: -66.9 },
  { name: "Santiago", country: "Chile", lat: -33.45, lng: -70.67 },
  { name: "Montreal", country: "Canada", lat: 45.5, lng: -73.57 },
  { name: "New York", country: "USA", lat: 40.71, lng: -74.01 },
  { name: "Bogotá", country: "Colombia", lat: 4.71, lng: -74.07 },
  { name: "Lima", country: "Peru", lat: -12.05, lng: -77.04 },
  { name: "Toronto", country: "Canada", lat: 43.65, lng: -79.38 },
  { name: "Havana", country: "Cuba", lat: 23.11, lng: -82.37 },
  { name: "Atlanta", country: "USA", lat: 33.75, lng: -84.39 },
  { name: "Chicago", country: "USA", lat: 41.88, lng: -87.63 },
  { name: "Dallas", country: "USA", lat: 32.78, lng: -96.8 },
  { name: "Winnipeg", country: "Canada", lat: 49.9, lng: -97.14 },
  { name: "Mexico City", country: "Mexico", lat: 19.43, lng: -99.13 },
  { name: "Regina", country: "Canada", lat: 50.45, lng: -104.62 },
  { name: "Denver", country: "USA", lat: 39.74, lng: -104.99 },
  { name: "Phoenix", country: "USA", lat: 33.45, lng: -112.07 },
  { name: "Edmonton", country: "Canada", lat: 53.55, lng: -113.49 },
  { name: "Calgary", country: "Canada", lat: 51.05, lng: -114.07 },
  { name: "Los Angeles", country: "USA", lat: 34.05, lng: -118.24 },
  { name: "San Francisco", country: "USA", lat: 37.77, lng: -122.42 },
  { name: "Seattle", country: "USA", lat: 47.61, lng: -122.33 },
  { name: "Vancouver", country: "Canada", lat: 49.28, lng: -123.12 },
  { name: "Anchorage", country: "USA", lat: 61.22, lng: -149.9 },
  { name: "Honolulu", country: "USA", lat: 21.31, lng: -157.86 },
  { name: "Pago Pago", country: "American Samoa", lat: -14.28, lng: -170.7 },
];

/** Total gifts Santa delivers in one night. */
export const TOTAL_GIFTS = 8_200_000_000;

/** The moment Santa passes a longitude, for the flight in `year`. */
export function arrivalAt(lng: number, year: number) {
  return Date.UTC(year, 11, 25) - (lng / 15) * HOUR;
}

export type FlightPlan = {
  year: number;
  takeoff: number;
  landing: number;
  stops: TimedStop[];
};

const plans = new Map<number, FlightPlan>();

export function flightPlan(year: number): FlightPlan {
  const cached = plans.get(year);
  if (cached) return cached;

  const cities = [...CITIES]
    .sort((a, b) => b.lng - a.lng)
    .map((c) => ({ ...c, arrival: arrivalAt(c.lng, year) }));
  const first = cities[0];
  const last = cities[cities.length - 1];
  const takeoff = first.arrival - 2 * HOUR;
  const landing = last.arrival + 2 * HOUR;

  const plan: FlightPlan = {
    year,
    takeoff,
    landing,
    stops: [
      { ...NORTH_POLE, arrival: takeoff },
      ...cities,
      { ...NORTH_POLE, lng: last.lng, arrival: landing },
    ],
  };
  plans.set(year, plan);
  return plan;
}

/** The flight to show at `now`: this year's, or next year's once he's home. */
export function currentPlan(now: number) {
  const year = new Date(now).getUTCFullYear();
  const plan = flightPlan(year);
  return now > plan.landing + 12 * HOUR ? flightPlan(year + 1) : plan;
}

export type Phase = "workshop" | "flying" | "home";

export type SantaStatus = {
  phase: Phase;
  plan: FlightPlan;
  position: LngLat;
  /** Last place he visited (or the North Pole). */
  previous: TimedStop;
  /** Where he's going next. */
  next: TimedStop;
  /** Index of `next` in plan.stops. */
  nextIndex: number;
  /** 0 → 1 over the whole flight. */
  progress: number;
  giftsDelivered: number;
  /** He's within a couple of minutes of a stop. */
  delivering: boolean;
  /** Towns (1,000+ people) visited so far, out of TOTAL_TOWNS. */
  townsVisited: number;
  /** Reindeer in the air right now (0 on the ground). */
  reindeerFlying: number;
};

/** Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen and Rudolph. */
export const REINDEER = 9;

export function santaAt(now: number): SantaStatus {
  const plan = currentPlan(now);
  const { stops, takeoff, landing } = plan;

  if (now <= takeoff || now >= landing) {
    const pole = now <= takeoff ? stops[0] : stops[stops.length - 1];
    const home = now >= landing;
    return {
      phase: home ? "home" : "workshop",
      plan,
      position: [pole.lng, pole.lat],
      previous: pole,
      next: home ? pole : stops[1],
      nextIndex: home ? stops.length - 1 : 1,
      progress: home ? 1 : 0,
      giftsDelivered: home ? TOTAL_GIFTS : 0,
      delivering: false,
      townsVisited: home ? TOTAL_TOWNS : 0,
      reindeerFlying: 0,
    };
  }

  let i = 1;
  while (i < stops.length - 1 && stops[i].arrival <= now) i++;
  const previous = stops[i - 1];
  const next = stops[i];
  const span = next.arrival - previous.arrival || 1;
  const t = Math.min(1, Math.max(0, (now - previous.arrival) / span));
  const position: LngLat = [
    previous.lng + (next.lng - previous.lng) * t,
    previous.lat + (next.lat - previous.lat) * t,
  ];
  const progress = (now - takeoff) / (landing - takeoff);
  const towns = townsVisitedAt(now, plan.year);

  return {
    phase: "flying",
    plan,
    position,
    previous,
    next,
    nextIndex: i,
    progress,
    // Busy regions (lots of towns) mean lots of presents.
    giftsDelivered: Math.floor((TOTAL_GIFTS * towns) / TOTAL_TOWNS),
    delivering: now - previous.arrival < 2 * 60_000 && i > 1,
    townsVisited: towns,
    reindeerFlying: REINDEER,
  };
}

/** Running total of towns per slice, so a lookup is one step. */
const TOWNS_BEFORE_SLICE: number[] = [];
let runningTotal = 0;
for (const n of TOWNS_PER_SLICE) {
  TOWNS_BEFORE_SLICE.push(runningTotal);
  runningTotal += n;
}

/**
 * How many of the world's towns Santa has reached by `now`. Midnight sweeps
 * west at 15° an hour, so it's every town east of the midnight line.
 */
export function townsVisitedAt(now: number, year: number) {
  const midnightLng = ((Date.UTC(year, 11, 25) - now) / HOUR) * 15;
  if (midnightLng >= 180) return 0;
  if (midnightLng <= -180) return TOTAL_TOWNS;
  const pos = (180 - midnightLng) / TOWN_STEP;
  const k = Math.min(TOWNS_PER_SLICE.length - 1, Math.floor(pos));
  return TOWNS_BEFORE_SLICE[k] + Math.floor((pos - k) * TOWNS_PER_SLICE[k]);
}

export { TOTAL_TOWNS };

/** Santa's trail so far: every stop he has passed, then where he is now. */
export function trail(status: SantaStatus): LngLat[] {
  if (status.phase === "workshop") return [];
  const passed = status.plan.stops
    .slice(0, status.nextIndex)
    .map((s): LngLat => [s.lng, s.lat]);
  return [...passed, status.position];
}

/** Distance in km between two points. */
export function distanceKm([lng1, lat1]: LngLat, [lng2, lat2]: LngLat) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

export function countdown(ms: number): Countdown {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: ms <= 0,
  };
}
