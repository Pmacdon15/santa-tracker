"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource } from "maplibre-gl";
import * as maplibregl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { trail } from "@/lib/santa";
import { HouseIcon, SleighIcon } from "./icons";
import { useSanta, useTracker } from "./tracker-provider";

/** Free vector tiles from OpenFreeMap: no API key, no billing. */
const STYLE = "https://tiles.openfreemap.org/styles/dark";
const FALLBACK_STYLE = "https://tiles.openfreemap.org/styles/positron";

// See scripts/copy-maplibre-worker.mjs.
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

type Focus = "santa" | "home" | "world";

function addLayers(map: maplibregl.Map) {
  if (map.getSource("trail")) return;
  map.addSource("stops", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });
  map.addSource("trail", {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: [] },
    },
  });
  map.addLayer({
    id: "trail-glow",
    type: "line",
    source: "trail",
    paint: {
      "line-color": "#ffcf4a",
      "line-width": 10,
      "line-opacity": 0.25,
      "line-blur": 6,
    },
    layout: { "line-cap": "round", "line-join": "round" },
  });
  map.addLayer({
    id: "trail",
    type: "line",
    source: "trail",
    paint: {
      "line-color": "#ffe28a",
      "line-width": 3,
      "line-dasharray": [1, 1.6],
    },
    layout: { "line-cap": "round", "line-join": "round" },
  });
  map.addLayer({
    id: "stops",
    type: "circle",
    source: "stops",
    paint: {
      "circle-radius": ["case", ["get", "visited"], 5, 3],
      "circle-color": ["case", ["get", "visited"], "#ff6b8b", "#ffffff"],
      "circle-opacity": ["case", ["get", "visited"], 1, 0.45],
      "circle-stroke-width": ["case", ["get", "visited"], 2, 0],
      "circle-stroke-color": "#ffffff",
    },
  });
}

export default function SantaMap() {
  const santa = useSanta();
  const { home, preview } = useTracker();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const santaMarker = useRef<maplibregl.Marker | null>(null);
  const homeMarker = useRef<maplibregl.Marker | null>(null);
  const [santaEl] = useState(() => document.createElement("div"));
  const [homeEl] = useState(() => document.createElement("div"));
  const [ready, setReady] = useState(false);
  const [focus, setFocus] = useState<Focus>("santa");
  const [failed, setFailed] = useState(false);

  // Create the map once.
  useEffect(() => {
    if (!container.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: container.current,
        style: STYLE,
        center: [0, 30],
        zoom: 1.2,
        minZoom: 0.8,
        maxZoom: 14,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch (error) {
      // Older phones without WebGL2 still get everything except the map.
      console.warn("Map unavailable", error);
      setFailed(true);
      return;
    }
    map.touchZoomRotate.disableRotation();
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    let fellBack = false;
    map.on("error", (e: { error?: unknown }) => {
      // If the dark style can't load, use the light one instead.
      if (!fellBack && !map.isStyleLoaded()) {
        fellBack = true;
        console.warn("Map style failed, using fallback", e.error);
        map.setStyle(FALLBACK_STYLE);
      }
    });
    map.on("style.load", () => {
      addLayers(map);
      setReady(true);
    });
    map.on("dragstart", () => setFocus("world"));

    santaEl.className = "santa-marker";
    homeEl.className = "home-marker";
    santaMarker.current = new maplibregl.Marker({
      element: santaEl,
      anchor: "center",
    })
      .setLngLat([25, 82])
      .addTo(map);
    homeMarker.current = new maplibregl.Marker({
      element: homeEl,
      anchor: "bottom",
    });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [santaEl, homeEl]);

  // Keep the house pinned.
  useEffect(() => {
    const map = mapRef.current;
    const marker = homeMarker.current;
    if (!map || !marker) return;
    if (home) marker.setLngLat([home.lng, home.lat]).addTo(map);
    else marker.remove();
  }, [home]);

  // Move Santa, draw his trail, follow him.
  const position = santa?.position;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !santa || !position) return;
    santaMarker.current?.setLngLat(position);
    if (!ready) return;

    (map.getSource("trail") as GeoJSONSource | undefined)?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: trail(santa) },
    });
    (map.getSource("stops") as GeoJSONSource | undefined)?.setData({
      type: "FeatureCollection",
      features: santa.plan.stops.slice(1, -1).map((s, i) => ({
        type: "Feature",
        properties: { name: s.name, visited: i + 1 < santa.nextIndex },
        geometry: { type: "Point", coordinates: [s.lng, s.lat] },
      })),
    });

    if (focus === "santa") {
      const zoom = santa.phase === "flying" ? 3 : 1.6;
      if (preview)
        map.jumpTo({ center: position, zoom: Math.max(map.getZoom(), zoom) });
      else
        map.easeTo({
          center: position,
          zoom: Math.max(map.getZoom(), zoom),
          duration: 900,
        });
    }
    // Runs every clock tick: Santa is always moving.
  }, [santa, position, ready, focus, preview]);

  function goTo(next: Focus) {
    setFocus(next);
    const map = mapRef.current;
    if (!map) return;
    if (next === "home" && home) {
      map.flyTo({ center: [home.lng, home.lat], zoom: 10, duration: 1600 });
    } else if (next === "world") {
      map.flyTo({ center: [0, 25], zoom: 1.2, duration: 1600 });
    } else if (next === "santa" && position) {
      map.flyTo({ center: position, zoom: 3, duration: 1600 });
    }
  }

  return (
    <div className="relative">
      <div
        ref={container}
        className="h-[60vh] min-h-[360px] w-full overflow-hidden rounded-[2rem] bg-[#0f1530] sm:h-[520px]"
      />
      {failed ? (
        <div className="absolute inset-0 grid place-items-center rounded-[2rem] p-6 text-center">
          <div>
            <SleighIcon className="mx-auto w-40 animate-fly" />
            <p className="mt-3 text-lg font-semibold text-white">
              {santa?.phase === "flying"
                ? `Santa is flying to ${santa.next.name}!`
                : "This device can't draw the map, but Santa is right on schedule!"}
            </p>
          </div>
        </div>
      ) : null}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 sm:gap-2">
        <MapButton active={focus === "santa"} onClick={() => goTo("santa")}>
          🎅 Santa
        </MapButton>
        {home ? (
          <MapButton active={focus === "home"} onClick={() => goTo("home")}>
            🏡 My house
          </MapButton>
        ) : null}
        <MapButton active={focus === "world"} onClick={() => goTo("world")}>
          🌍 World
        </MapButton>
      </div>
      {createPortal(
        <div className="santa-marker-inner">
          <SleighIcon
            className="w-24 drop-shadow-[0_0_12px_rgba(255,226,138,0.8)] sm:w-28"
            title="Santa's sleigh"
          />
        </div>,
        santaEl,
      )}
      {createPortal(
        <div className="home-marker-inner">
          <HouseIcon
            className="size-14 drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
            title="Your house"
          />
        </div>,
        homeEl,
      )}
    </div>
  );
}

function MapButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-bold sm:px-4 shadow-lg ring-2 transition active:scale-95 ${
        active
          ? "bg-rose-500 text-white ring-white"
          : "bg-white/90 text-slate-700 ring-white/60"
      }`}
    >
      {children}
    </button>
  );
}
