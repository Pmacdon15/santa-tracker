import { flightPlan } from "./santa";

/**
 * A pretend clock for testing. Real time keeps running, scaled by `speed`,
 * starting from `start`. `loop` replays the night (used by the Preview button).
 */
export type Sim = {
  realStart: number;
  start: number;
  speed: number;
  loop: boolean;
};

/** Preview plays the whole night (about 28 hours) in about two minutes. */
export const PREVIEW_SPEED = 840;
const HOUR = 3_600_000;
const MAX_SPEED = 100_000;

/** The flight to aim at: this year's, unless it's already over. */
function upcomingPlan(realNow: number) {
  const year = new Date(realNow).getUTCFullYear();
  const plan = flightPlan(year);
  return realNow > plan.landing ? flightPlan(year + 1) : plan;
}

export function previewSim(realNow: number): Sim {
  return {
    realStart: realNow,
    start: upcomingPlan(realNow).takeoff - 30 * 60_000,
    speed: PREVIEW_SPEED,
    loop: true,
  };
}

/**
 * Reads test params from the URL:
 *
 * - `?preview` — same as the Preview button.
 * - `?hour=8` — 8 hours after takeoff (negative = before). Decimals work.
 * - `?at=2026-12-24T23:30` — a moment (local time unless you add Z or an offset).
 * - `?speed=60` — run the pretend clock 60× faster (default 1×, max 100,000×).
 */
export function simFromSearch(search: string, realNow: number): Sim | null {
  const params = new URLSearchParams(search);
  if (params.has("preview")) return previewSim(realNow);

  const speedParam = Number(params.get("speed"));
  const speed =
    Number.isFinite(speedParam) && speedParam > 0
      ? Math.min(speedParam, MAX_SPEED)
      : 1;

  const hour = params.get("hour");
  if (hour !== null && hour.trim() !== "" && Number.isFinite(Number(hour))) {
    const start = upcomingPlan(realNow).takeoff + Number(hour) * HOUR;
    return { realStart: realNow, start, speed, loop: false };
  }

  const at = params.get("at");
  if (at) {
    const start = Date.parse(at);
    if (Number.isFinite(start))
      return { realStart: realNow, start, speed, loop: false };
  }

  if (params.has("speed")) {
    return { realStart: realNow, start: realNow, speed, loop: false };
  }
  return null;
}

export function simNow(sim: Sim, realNow: number) {
  const elapsed = (realNow - sim.realStart) * sim.speed;
  if (!sim.loop) return sim.start + elapsed;
  const plan = flightPlan(new Date(sim.start).getUTCFullYear());
  const length = plan.landing + 30 * 60_000 - sim.start;
  return sim.start + (elapsed % length);
}
