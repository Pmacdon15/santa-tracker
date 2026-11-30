"use client";

import { arrivalAt, countdown, distanceKm, TOTAL_GIFTS } from "@/lib/santa";
import { useSanta, useTracker } from "./tracker-provider";

const UNITS = [
  ["days", "Days"],
  ["hours", "Hours"],
  ["minutes", "Mins"],
  ["seconds", "Secs"],
] as const;

const TILE_COLORS = [
  "from-rose-400 to-red-500",
  "from-emerald-300 to-teal-500",
  "from-amber-200 to-orange-400",
  "from-sky-300 to-indigo-400",
];

export function CountdownTiles({
  ms,
  compact = false,
}: {
  ms: number | null;
  compact?: boolean;
}) {
  const c = ms === null ? null : countdown(ms);
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {UNITS.map(([key, label], i) => (
        <div
          key={key}
          className={`bubble-tile bg-linear-to-b ${TILE_COLORS[i]} ${compact ? "py-2" : "py-3 sm:py-4"}`}
        >
          <span
            className={`block font-bold tabular-nums leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.15)] ${compact ? "text-2xl" : "text-4xl sm:text-5xl"}`}
            suppressHydrationWarning
          >
            {c === null ? "--" : String(c[key]).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-wider opacity-90 sm:text-xs">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

function fmtTime(ms: number, withDay = true) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: withDay ? "short" : undefined,
    month: withDay ? "short" : undefined,
    day: withDay ? "numeric" : undefined,
    hour: "numeric",
    minute: "2-digit",
  }).format(ms);
}

/** Big headline: where Santa is and the countdown that matters most right now. */
export function SantaStatusPanel() {
  const santa = useSanta();
  const { now } = useTracker();

  if (!santa || now === null) {
    return (
      <div>
        <p className="status-line">Checking in with the elves…</p>
        <CountdownTiles ms={null} />
        <div className="progress mt-4">
          <span style={{ width: "0%" }} />
        </div>
      </div>
    );
  }

  const { phase, plan, next, previous, progress } = santa;
  let headline: string;
  let sub: string;
  let target: number;

  if (phase === "workshop") {
    headline = "Santa is packing the sleigh 🎁";
    sub = `Takeoff from the North Pole: ${fmtTime(plan.takeoff)}`;
    target = plan.takeoff;
  } else if (phase === "flying") {
    headline = santa.delivering
      ? `Delivering presents in ${previous.name}! ✨`
      : `Flying to ${next.name}, ${next.country}`;
    sub =
      previous.name === "North Pole"
        ? "Just left the North Pole!"
        : `Last stop: ${previous.name}, ${previous.country}`;
    target = next.arrival;
  } else {
    headline = "Santa is home, sipping cocoa ☕";
    sub = "Every present delivered. See you next year!";
    target = plan.takeoff;
  }

  return (
    <div>
      <p className="status-line">{headline}</p>
      <p className="mb-4 text-sm text-white/80 sm:text-base">{sub}</p>
      <CountdownTiles ms={phase === "home" ? 0 : target - now} />
      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs font-semibold text-white/80">
          <span>North Pole</span>
          <span>{Math.round(progress * 100)}% of the night</span>
          <span>Home</span>
        </div>
        <div className="progress">
          <span style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

/** "How long until Santa reaches your city." */
export function CityEta() {
  const santa = useSanta();
  const { now, home } = useTracker();

  if (!home) {
    return (
      <p className="text-center text-base text-slate-600">
        Pop in your address above and we&apos;ll count down to Santa reaching
        your town. 🏡
      </p>
    );
  }
  if (!santa || now === null) {
    return <CountdownTiles ms={null} compact />;
  }

  const eta = arrivalAt(home.lng, santa.plan.year);
  const left = eta - now;
  const away = Math.round(distanceKm(santa.position, [home.lng, home.lat]));

  return (
    <div className="space-y-4">
      <p className="text-center text-lg font-semibold text-slate-700">
        {left > 0 ? (
          <>
            Santa reaches <span className="text-rose-500">{home.city}</span> in…
          </>
        ) : (
          <>
            Santa has visited <span className="text-rose-500">{home.city}</span>
            ! 🎄
          </>
        )}
      </p>
      <CountdownTiles ms={left} compact />
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="mini-stat">
          <span className="mini-stat-value">
            {left > 0 ? fmtTime(eta) : "Done! 🎉"}
          </span>
          <span className="mini-stat-label">Arrives around</span>
        </div>
        <div className="mini-stat">
          <span className="mini-stat-value">
            {away < 5 ? "On your roof! 🦌" : `${away.toLocaleString()} km`}
          </span>
          <span className="mini-stat-label">Santa is this far away</span>
        </div>
      </div>
      {left > 0 && left < 3 * 3_600_000 ? (
        <p className="animate-wiggle text-center font-semibold text-emerald-600">
          He&apos;s getting close — time for bed! 😴
        </p>
      ) : null}
    </div>
  );
}

const nf = new Intl.NumberFormat();

export function GiftsDelivered() {
  const santa = useSanta();
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {santa ? nf.format(santa.giftsDelivered) : "0"}
    </span>
  );
}

export function CookiesEaten() {
  const santa = useSanta();
  // About one cookie per 3,000 gifts. He's only human (sort of).
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {santa ? nf.format(Math.floor(santa.giftsDelivered / 3000)) : "0"}
    </span>
  );
}

export function GiftsLeft() {
  const santa = useSanta();
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {nf.format(santa ? TOTAL_GIFTS - santa.giftsDelivered : TOTAL_GIFTS)}
    </span>
  );
}

export function PreviewToggle() {
  const { preview, togglePreview } = useTracker();
  return (
    <button
      type="button"
      onClick={togglePreview}
      className={`bubble-button ${preview ? "bg-amber-300 text-amber-950" : "bg-white/15 text-white ring-2 ring-white/40"}`}
      aria-pressed={preview}
    >
      {preview ? "⏹ Back to the real time" : "✨ Preview Santa's flight"}
    </button>
  );
}

export function PreviewBanner() {
  const { preview, now } = useTracker();
  if (!preview || now === null) return null;
  return (
    <div className="sticky top-3 z-30 mx-auto w-fit rounded-full bg-amber-300 px-4 py-2 text-sm font-bold text-amber-950 shadow-lg ring-4 ring-white/60">
      🎬 Preview: {fmtTime(now)} (super-speed)
    </div>
  );
}
