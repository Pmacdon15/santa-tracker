"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, type ReactNode, use, useEffect, useState } from "react";
import type { Place } from "@/lib/places";
import { flightPlan, santaAt } from "@/lib/santa";

const HOME_KEY = "santa-tracker:home";
/** Preview plays the whole night (about 28 hours) in about two minutes. */
const PREVIEW_SPEED = 840;

type Tracker = {
  /** null until the browser has the clock (keeps the static shell clean). */
  now: number | null;
  preview: boolean;
  togglePreview: () => void;
  home: Place | null;
  setHome: (place: Place | null) => void;
};

const TrackerContext = createContext<Tracker | null>(null);

export function useTracker() {
  const value = use(TrackerContext);
  if (!value)
    throw new Error("useTracker must be used inside <TrackerProvider>");
  return value;
}

/** Santa's status right now, or null before the clock starts. */
export function useSanta() {
  const { now } = useTracker();
  return now === null ? null : santaAt(now);
}

function readHome(): Place | null {
  try {
    const raw = localStorage.getItem(HOME_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Place;
    return typeof p.lat === "number" && typeof p.lng === "number" ? p : null;
  } catch {
    return null;
  }
}

/** Where preview starts: 30 minutes before takeoff of the next flight. */
function previewStart(realNow: number) {
  const year = new Date(realNow).getUTCFullYear();
  return flightPlan(year).takeoff - 30 * 60_000;
}

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [now, setNow] = useState<number | null>(null);
  const [home, setHomeState] = useState<Place | null>(null);
  const [preview, setPreview] = useState<{
    realStart: number;
    simStart: number;
  } | null>(null);

  useEffect(() => {
    setHomeState(readHome());
  }, []);

  useEffect(() => {
    const tick = () => {
      const real = Date.now();
      if (!preview) return setNow(real);
      const plan = flightPlan(new Date(preview.simStart).getUTCFullYear());
      const length = plan.landing + 30 * 60_000 - preview.simStart;
      const elapsed = ((real - preview.realStart) * PREVIEW_SPEED) % length;
      setNow(preview.simStart + elapsed);
    };
    tick();
    const id = setInterval(tick, preview ? 100 : 1000);
    return () => clearInterval(id);
  }, [preview]);

  const setHome = (place: Place | null) => {
    setHomeState(place);
    try {
      if (place) localStorage.setItem(HOME_KEY, JSON.stringify(place));
      else localStorage.removeItem(HOME_KEY);
    } catch {
      // Private mode: remember it for this visit only.
    }
  };

  const togglePreview = () => {
    setPreview((p) => {
      if (p) return null;
      const real = Date.now();
      return { realStart: real, simStart: previewStart(real) };
    });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TrackerContext
        value={{ now, preview: preview !== null, togglePreview, home, setHome }}
      >
        {children}
      </TrackerContext>
    </QueryClientProvider>
  );
}
