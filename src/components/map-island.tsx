"use client";

import dynamic from "next/dynamic";

/** The map needs the browser (WebGL), so it loads after the page shows. */
export const MapIsland = dynamic(() => import("./santa-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[60vh] min-h-[360px] w-full place-items-center rounded-[2rem] bg-[#0f1530] text-white/80 sm:h-[520px]">
      <span className="animate-bob text-lg font-semibold">
        Unrolling the map… 🗺️
      </span>
    </div>
  ),
});
