"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, type ReactNode, use, useEffect, useState } from "react";
import type { Place } from "@/lib/places";
import { santaAt } from "@/lib/santa";
import { previewSim, type Sim, simFromSearch, simNow } from "@/lib/sim";

const HOME_KEY = "santa-tracker:home";

type Tracker = {
  /** null until the browser has the clock (keeps the static shell clean). */
  now: number | null;
  /** A pretend clock is running (Preview button or test URL). */
  preview: boolean;
  sim: Sim | null;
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
  const [sim, setSim] = useState<Sim | null>(null);

  useEffect(() => {
    setHomeState(readHome());
    // Test links like ?hour=8 or ?at=2026-12-24T23:30&speed=60.
    setSim(simFromSearch(window.location.search, Date.now()));
  }, []);

  useEffect(() => {
    const tick = () => {
      const real = Date.now();
      setNow(sim ? simNow(sim, real) : real);
    };
    tick();
    const speed = sim?.speed ?? 1;
    const id = setInterval(tick, speed >= 20 ? 100 : speed > 1 ? 250 : 1000);
    return () => clearInterval(id);
  }, [sim]);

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
    if (sim) {
      setSim(null);
      // Drop any test params so a refresh shows real time too.
      if (window.location.search) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    } else {
      setSim(previewSim(Date.now()));
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TrackerContext
        value={{
          now,
          preview: sim !== null,
          sim,
          togglePreview,
          home,
          setHome,
        }}
      >
        {children}
      </TrackerContext>
    </QueryClientProvider>
  );
}
