// Builds the map's "who has Santa visited" layers into public/data:
//
//   countries.json  — every country (Natural Earth 1:50m), simplified
//   provinces.json  — every province / state / territory (Natural Earth 1:10m), simplified
//   towns.bin       — every town with 1,000+ people (GeoNames via all-the-cities)
//
// Each country and province gets two numbers from the towns inside it:
//   first = longitude of its most easterly town (Santa arrives here first)
//   last  = longitude of its most westerly town (when he's done there)
// Santa reaches a town when local midnight passes over its longitude, so the
// map can colour everything from one number, the midnight line, without any
// per-frame work.
//
// Run: bun run data:map   (downloads Natural Earth from GitHub, needs network)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import mapshaper from "mapshaper";

const require = createRequire(import.meta.url);
const towns = require("all-the-cities");

const NE =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";
const OUT = "public/data";
const TMP = join(tmpdir(), "santa-map-data");
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

async function download(name) {
  const path = join(TMP, `${name}.geojson`);
  try {
    readFileSync(path);
    return path;
  } catch {}
  console.log(`Downloading ${name}…`);
  const res = await fetch(`${NE}/${name}.geojson`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  return path;
}

/** Longitude range of the towns in each group. */
function ranges(keyOf) {
  const map = new Map();
  for (const t of towns) {
    const key = keyOf(t);
    if (!key) continue;
    const lng = t.loc.coordinates[0];
    const r = map.get(key);
    if (r) {
      r.first = Math.max(r.first, lng);
      r.last = Math.min(r.last, lng);
      r.n++;
    } else map.set(key, { first: lng, last: lng, n: 1 });
  }
  return map;
}

/** Fallback for areas with no towns: the shape's own longitude range. */
function shapeRange(geometry) {
  let first = -Infinity;
  let last = Infinity;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      first = Math.max(first, c[0]);
      last = Math.min(last, c[0]);
    } else c.forEach(walk);
  };
  walk(geometry.coordinates);
  return { first, last, n: 0 };
}

async function simplify(input, output, fields, percent) {
  await mapshaper.runCommands(
    `-i "${input}" -filter-fields ${fields} -simplify ${percent}% keep-shapes -clean -o "${output}" format=geojson precision=0.001`,
  );
  return JSON.parse(readFileSync(output, "utf8"));
}

function finish(fc, file, pick) {
  for (const f of fc.features) {
    if (!f.geometry) continue;
    const { name, range } = pick(f.properties);
    const r = range ?? shapeRange(f.geometry);
    f.properties = {
      name,
      first: Math.round(r.first * 100) / 100,
      last: Math.round(r.last * 100) / 100,
    };
  }
  fc.features = fc.features.filter((f) => f.geometry);
  const json = JSON.stringify(fc);
  writeFileSync(join(OUT, file), json);
  console.log(
    `${file}: ${fc.features.length} areas, ${(json.length / 1024).toFixed(0)} KB`,
  );
}

// Countries ---------------------------------------------------------------
const byCountry = ranges((t) => t.country);
const countries = await simplify(
  await download("ne_50m_admin_0_countries"),
  join(TMP, "countries.json"),
  "NAME,ISO_A2_EH",
  20,
);
finish(countries, "countries.json", (p) => ({
  name: p.NAME,
  range: byCountry.get(p.ISO_A2_EH),
}));

// Provinces / states / territories ---------------------------------------
const byProvince = ranges((t) =>
  t.adminCode ? `${t.country}.${t.adminCode}` : null,
);
const provinces = await simplify(
  await download("ne_10m_admin_1_states_provinces"),
  join(TMP, "provinces.json"),
  "name,gn_a1_code",
  3,
);
finish(provinces, "provinces.json", (p) => ({
  name: p.name,
  range: byProvince.get(p.gn_a1_code),
}));

// Towns: sorted west to east, stored as Int32 deltas (× 10,000, about 11 m) -----------
// Deltas between neighbours are small numbers, so the file gzips well.
// Layout: [count, lng0, lat0, dLng1, dLat1, …]
const sorted = towns
  .map((t) => [
    Math.round(t.loc.coordinates[0] * 1e4),
    Math.round(t.loc.coordinates[1] * 1e4),
  ])
  .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const buf = new Int32Array(1 + sorted.length * 2);
buf[0] = sorted.length;
let prevLng = 0;
let prevLat = 0;
sorted.forEach(([lng, lat], i) => {
  buf[1 + i * 2] = lng - prevLng;
  buf[2 + i * 2] = lat - prevLat;
  prevLng = lng;
  prevLat = lat;
});
writeFileSync(join(OUT, "towns.bin"), Buffer.from(buf.buffer));
console.log(
  `towns.bin: ${sorted.length} towns, ${(buf.byteLength / 1024).toFixed(0)} KB`,
);
