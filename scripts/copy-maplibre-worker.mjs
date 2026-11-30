// MapLibre loads its web worker from a URL next to its own file. Bundlers rename
// that file, so we serve an exact copy from /public and point MapLibre at it.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/dist/maplibre-gl.css"));
mkdirSync("public/maplibre", { recursive: true });
copyFileSync(
  join(dist, "maplibre-gl-worker.mjs"),
  "public/maplibre/maplibre-gl-worker.mjs",
);
console.log("Copied MapLibre worker to public/maplibre");
