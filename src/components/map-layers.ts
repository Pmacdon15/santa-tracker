import type {
  ExpressionSpecification,
  GeoJSONSource,
  Map as MapLibreMap,
} from "maplibre-gl";

/*
 * "Where has Santa been" layers, built from scripts/build-map-data.mjs:
 *
 *   zoomed out   → countries
 *   zoomed in    → provinces / states / territories
 *   closer still → every town with 1,000+ people
 *
 * Every shape carries `first` (its most easterly town's longitude) and `last`
 * (its most westerly). Santa has visited everything east of the midnight line,
 * so one global value, "midnight", colours the whole map. Moving it is cheap:
 * no data is re-sent.
 */

/** Before takeoff nothing is visited; after landing, everything is. */
export const NOT_STARTED = 999;
export const ALL_DONE = -999;

const COUNTRY_TO_PROVINCE_ZOOM: [number, number] = [2.6, 3.6];
const TOWNS_MIN_ZOOM = 4.5;

const midnight: ExpressionSpecification = [
  "coalesce",
  ["global-state", "midnight"],
  NOT_STARTED,
];

/** Every town in it is past midnight. */
const done: ExpressionSpecification = [">=", ["get", "last"], midnight];
/** Santa is part-way through it. */
const busy: ExpressionSpecification = [">=", ["get", "first"], midnight];

export const COLORS = {
  done: "#22c55e",
  busy: "#ff4d5e",
  todo: "rgba(255,255,255,0.0)",
} as const;

const fillColor: ExpressionSpecification = [
  "case",
  done,
  COLORS.done,
  busy,
  COLORS.busy,
  COLORS.todo,
];

const lineColor: ExpressionSpecification = [
  "case",
  done,
  "rgba(134,239,172,0.9)",
  busy,
  "rgba(255,180,190,0.95)",
  "rgba(255,255,255,0.22)",
];

/** Put our shapes under the base map's labels so names stay readable. */
function firstLabelLayer(map: MapLibreMap) {
  return map.getStyle().layers?.find((l) => l.type === "symbol")?.id;
}

export function addVisitedLayers(map: MapLibreMap) {
  if (map.getSource("countries")) return;
  const before = firstLabelLayer(map);
  const [fadeStart, fadeEnd] = COUNTRY_TO_PROVINCE_ZOOM;

  map.addSource("countries", { type: "geojson", data: "/data/countries.json" });
  map.addLayer(
    {
      id: "countries-fill",
      type: "fill",
      source: "countries",
      maxzoom: fadeEnd,
      paint: {
        "fill-color": fillColor,
        "fill-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          fadeStart,
          0.38,
          fadeEnd,
          0,
        ],
      },
    },
    before,
  );
  map.addLayer(
    {
      id: "countries-line",
      type: "line",
      source: "countries",
      maxzoom: fadeEnd,
      paint: { "line-color": lineColor, "line-width": 0.8 },
    },
    before,
  );

  // Provinces are bigger, so they only download once you zoom in.
  map.addSource("provinces", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });
  map.addLayer(
    {
      id: "provinces-fill",
      type: "fill",
      source: "provinces",
      minzoom: fadeStart,
      paint: {
        "fill-color": fillColor,
        "fill-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          fadeStart,
          0,
          fadeEnd,
          0.34,
          8,
          0.22,
          10,
          0.08,
        ],
      },
    },
    before,
  );
  map.addLayer(
    {
      id: "provinces-line",
      type: "line",
      source: "provinces",
      minzoom: fadeStart,
      paint: {
        "line-color": lineColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.4, 7, 1.2],
      },
    },
    before,
  );

  map.addSource("towns", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
    buffer: 16,
  });
  map.addLayer(
    {
      id: "towns",
      type: "circle",
      source: "towns",
      minzoom: TOWNS_MIN_ZOOM,
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          TOWNS_MIN_ZOOM,
          1.8,
          8,
          3.2,
          12,
          6,
        ],
        "circle-color": [
          "case",
          [">=", ["get", "lng"], midnight],
          COLORS.busy,
          "rgba(255,255,255,0.55)",
        ],
        "circle-stroke-width": [
          "interpolate",
          ["linear"],
          ["zoom"],
          6,
          0,
          9,
          ["case", [">=", ["get", "lng"], midnight], 1.5, 0],
        ],
        "circle-stroke-color": "#ffffff",
      },
    },
    before,
  );

  // The midnight line Santa follows.
  map.addSource("midnight", {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });
  map.addLayer({
    id: "midnight-line",
    type: "line",
    source: "midnight",
    paint: {
      "line-color": "#ffe28a",
      "line-width": 2,
      "line-opacity": 0.7,
      "line-dasharray": [2, 2],
    },
  });

  loadOnZoom(map, "provinces", fadeStart - 0.2, loadProvinces);
  loadOnZoom(map, "towns", TOWNS_MIN_ZOOM - 0.3, loadTowns);
}

/** Fill a source with data the first time the map reaches `zoom`. */
function loadOnZoom(
  map: MapLibreMap,
  source: string,
  zoom: number,
  load: () => Promise<GeoJSON.FeatureCollection>,
) {
  const check = () => {
    if (map.getZoom() < zoom) return;
    map.off("zoomend", check);
    load()
      .then((data) =>
        (map.getSource(source) as GeoJSONSource | undefined)?.setData(data),
      )
      .catch((error) => console.warn(`Couldn't load ${source}`, error));
  };
  map.on("zoomend", check);
  check();
}

let provincesPromise: Promise<GeoJSON.FeatureCollection> | null = null;
function loadProvinces() {
  provincesPromise ??= fetch("/data/provinces.json").then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  return provincesPromise;
}

let townsPromise: Promise<GeoJSON.FeatureCollection> | null = null;
/** Decodes towns.bin: [count, lng0, lat0, dLng1, dLat1, …] × 10,000. */
function loadTowns() {
  townsPromise ??= fetch("/data/towns.bin")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.arrayBuffer();
    })
    .then((buffer) => {
      const data = new Int32Array(buffer);
      const count = data[0];
      const features: GeoJSON.Feature<GeoJSON.Point>[] = new Array(count);
      let lng = 0;
      let lat = 0;
      for (let i = 0; i < count; i++) {
        lng += data[1 + i * 2];
        lat += data[2 + i * 2];
        const x = lng / 1e4;
        features[i] = {
          type: "Feature",
          properties: { lng: x },
          geometry: { type: "Point", coordinates: [x, lat / 1e4] },
        };
      }
      return {
        type: "FeatureCollection",
        features,
      } as GeoJSON.FeatureCollection;
    });
  return townsPromise;
}

/** Move the midnight line; recolours every country, province and town. */
export function setMidnight(map: MapLibreMap, lng: number) {
  map.setGlobalStateProperty("midnight", lng);
  const visible = lng < 180 && lng > -180;
  (map.getSource("midnight") as GeoJSONSource | undefined)?.setData({
    type: "FeatureCollection",
    features: visible
      ? [
          {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: [
                [lng, -84],
                [lng, 84],
              ],
            },
          },
        ]
      : [],
  });
}
