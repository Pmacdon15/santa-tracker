"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useId, useState } from "react";
import { locateHomeAction, searchPlacesAction } from "@/app/actions";
import { MIN_QUERY_LENGTH, normalizeQuery, type Place } from "@/lib/places";
import { HouseIcon } from "./icons";
import { useTracker } from "./tracker-provider";

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

function currentPosition() {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This device can't share its location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      resolve,
      (e) => {
        reject(
          new Error(
            e.code === e.PERMISSION_DENIED
              ? "No problem! Type your address instead."
              : "Couldn't find you. Try typing your address.",
          ),
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    );
  });
}

export function AddressSearch() {
  const { home, setHome } = useTracker();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
  const listId = useId();

  const query = normalizeQuery(useDebounced(text, 250));
  const enabled = query.length >= MIN_QUERY_LENGTH;

  const places = useQuery({
    queryKey: ["places", query],
    queryFn: () => searchPlacesAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const locate = useMutation({
    mutationFn: async () => {
      const pos = await currentPosition();
      return locateHomeAction({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    },
    onSuccess: (place) => choose(place),
  });

  function choose(place: Place) {
    setHome(place);
    setText("");
    setOpen(false);
    setEditing(false);
  }

  const results = enabled ? (places.data ?? []) : [];
  const showList =
    open && enabled && (results.length > 0 || !places.isFetching);

  if (home && !editing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-3xl bg-emerald-50 p-3 ring-2 ring-emerald-200 sm:p-4">
          <HouseIcon className="size-14 shrink-0 animate-bob" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold text-slate-800">
              {home.label}
            </p>
            <p className="truncate text-sm text-slate-500">{home.detail}</p>
          </div>
          <button
            type="button"
            className="bubble-button bg-white text-emerald-700 ring-2 ring-emerald-200"
            onClick={() => setEditing(true)}
          >
            Change
          </button>
        </div>
        <p className="rounded-3xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800 ring-2 ring-amber-100">
          Don&apos;t forget: cookies for Santa 🍪 and carrots for the reindeer
          🥕
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Your address
        </label>
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-2xl">
          🏠
        </span>
        <input
          id={`${listId}-input`}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && results[active] ? `${listId}-${active}` : undefined
          }
          autoComplete="off"
          placeholder="Type your address or town…"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!showList) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className="w-full rounded-full border-4 border-rose-200 bg-white py-4 pr-12 pl-14 text-lg text-slate-800 shadow-inner outline-none transition placeholder:text-slate-400 focus:border-rose-400"
        />
        {places.isFetching ? (
          <span className="absolute top-1/2 right-5 -translate-y-1/2 animate-spin text-xl">
            ❄️
          </span>
        ) : null}

        {showList ? (
          <div
            id={listId}
            role="listbox"
            className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-3xl bg-white p-2 shadow-2xl ring-4 ring-rose-100"
          >
            {places.isError ? (
              <p className="px-4 py-3 text-rose-600">{places.error.message}</p>
            ) : results.length === 0 ? (
              <p className="px-4 py-3 text-slate-500">
                Hmm, the elves can&apos;t find that. Try a town name! 🔍
              </p>
            ) : (
              results.map((place, i) => (
                <div
                  key={place.id}
                  tabIndex={-1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") choose(place);
                  }}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(place)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition ${
                    i === active ? "bg-rose-50" : ""
                  }`}
                >
                  <span className="text-xl">📍</span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-800">
                      {place.label}
                    </span>
                    <span className="block truncate text-sm text-slate-500">
                      {place.detail}
                    </span>
                  </span>
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => locate.mutate()}
          disabled={locate.isPending}
          className="bubble-button bg-emerald-500 text-white disabled:opacity-60"
        >
          {locate.isPending ? "Finding you… 🧭" : "📍 Use my location"}
        </button>
        {home ? (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="bubble-button bg-slate-100 text-slate-600"
          >
            Cancel
          </button>
        ) : null}
      </div>
      {locate.isError ? (
        <p className="text-center text-sm font-semibold text-rose-600">
          {locate.error.message}
        </p>
      ) : null}
      <p className="text-center text-xs text-slate-400">
        Your home is saved on this device only. 🤫
      </p>
    </div>
  );
}
