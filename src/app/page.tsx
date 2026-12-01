import { AddressSearch } from "@/components/address-search";
import {
  CookieIcon,
  GiftIcon,
  HouseIcon,
  ReindeerIcon,
  SleighIcon,
  StarIcon,
} from "@/components/icons";
import { MapIsland } from "@/components/map-island";
import { Snow } from "@/components/snow";
import {
  CityEta,
  CookiesEaten,
  GiftsDelivered,
  PreviewBanner,
  PreviewToggle,
  ReindeerFlying,
  SantaStatusPanel,
  TotalTowns,
  TownsVisited,
} from "@/components/status";
import { TrackerProvider } from "@/components/tracker-provider";

/*
 * Fully static: every heading, card and label below is in the prerendered
 * shell. The live bits (clock, address, map) are small client islands.
 */
export default function Home() {
  return (
    <TrackerProvider>
      <Snow />
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-6 pb-16 sm:gap-8 sm:pt-10">
        <PreviewBanner />

        <header className="text-center">
          <div className="mx-auto mb-2 w-52 animate-fly sm:w-64">
            <SleighIcon title="Santa flying in his sleigh" className="w-full" />
          </div>
          <h1 className="title-candy text-5xl font-bold leading-none sm:text-7xl">
            Santa Tracker
          </h1>
          <p className="mt-3 text-lg text-white/85 sm:text-xl">
            Follow Santa live on Christmas Eve, and find out when he&apos;ll
            reach your town! <StarIcon className="inline size-5 text-white" />
          </p>
        </header>

        <section className="card-night" aria-labelledby="status-heading">
          <h2 id="status-heading" className="card-title text-white">
            <span className="card-emoji">🎅</span> Where&apos;s Santa?
          </h2>
          <SantaStatusPanel />
          <div className="mt-5 flex justify-center">
            <PreviewToggle />
          </div>
        </section>

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
          <section className="card-snow" aria-labelledby="home-heading">
            <h2 id="home-heading" className="card-title text-slate-800">
              <span className="card-emoji">🏡</span> Where do you live?
            </h2>
            <AddressSearch />
          </section>

          <section className="card-snow" aria-labelledby="eta-heading">
            <h2 id="eta-heading" className="card-title text-slate-800">
              <span className="card-emoji">⏰</span> When is he coming?
            </h2>
            <CityEta />
          </section>
        </div>

        <section
          className="card-night !p-3 sm:!p-4"
          aria-labelledby="map-heading"
        >
          <h2 id="map-heading" className="card-title px-2 pt-2 text-white">
            <span className="card-emoji">🗺️</span> Live sleigh map
          </h2>
          <MapIsland />
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-1">
              <SleighIcon className="w-9" /> Santa
            </span>
            <span className="inline-flex items-center gap-1">
              <HouseIcon className="size-6" /> Your house
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-3.5 rounded-sm bg-[#22c55e]/70 ring-1 ring-green-200" />
              All done
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-3.5 rounded-sm bg-[#ff4d5e]/70 ring-1 ring-red-200" />
              Santa&apos;s busy here
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-3 rounded-full bg-[#ff4d5e] ring-2 ring-white" />
              Town visited
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-2 rounded-full bg-white/60" />
              Still to go
            </span>
          </p>
          <p className="mt-1 px-2 text-center text-xs text-white/55">
            Zoom in to go from countries to provinces and states, then town by
            town.
          </p>
        </section>

        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            Santa&apos;s stats
          </h2>
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <li className="stat-bubble bg-red-50">
              <GiftIcon className="stat-icon" />
              <span className="stat-value text-red-600">
                <GiftsDelivered />
              </span>
              <span className="stat-label">Gifts delivered</span>
            </li>
            <li className="stat-bubble bg-emerald-50">
              <CookieIcon className="stat-icon" />
              <span className="stat-value text-green-700">
                <CookiesEaten />
              </span>
              <span className="stat-label">Cookies eaten</span>
            </li>
            <li className="stat-bubble bg-white">
              <ReindeerIcon className="stat-icon" />
              <span className="stat-value text-red-600">
                <ReindeerFlying />
              </span>
              <span className="stat-label">Reindeer flying</span>
            </li>
            <li className="stat-bubble bg-red-50">
              <span className="stat-icon grid place-items-center text-4xl">
                🏘️
              </span>
              <span className="stat-value text-green-700">
                <TownsVisited />
              </span>
              <span className="stat-label">
                Towns visited of <TotalTowns />
              </span>
            </li>
          </ul>
        </section>

        <footer className="text-center text-sm text-white/60">
          <p>
            Santa visits every town around midnight, east to west. Made with 💖
            at the North Pole (and{" "}
            <a className="underline decoration-dotted" href="https://patmac.ca">
              patmac.ca
            </a>
            ).
          </p>
          <p className="mt-1">
            Map tiles: OpenFreeMap · Data © OpenStreetMap contributors · Towns:
            GeoNames (CC BY 4.0) · Borders: Natural Earth
          </p>
        </footer>
      </main>
    </TrackerProvider>
  );
}
