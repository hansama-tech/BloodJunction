"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { List, Map, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LocationSelector from "./LocationSelector";
import BloodDoner, { type DirectoryDonor } from "./BloodDoner";
import AllBloodBank, { type DirectoryBank } from "./AllBloodBank";
import { BLOOD_GROUPS, normalizeBloodGroup, PUBLIC_SEARCH_LIMIT } from "@/lib/public-directory";

function MapLoading() {
  const tr = usePublicText();
  return <p role="status" className="p-4">{tr("Loading map…")}</p>;
}

const BankMap = dynamic(() => import("./MapComponent"), { ssr: false, loading: MapLoading });
const regionLabels = { state: "State", district: "District", city: "City" } as const;

type Filters = { state: string; district: string; city: string; group: string; radius: string; coordinates: [number, number] | null };
const defaults: Filters = { state: "", district: "", city: "", group: "", radius: "30", coordinates: null };
const selectClass = "h-10 w-full min-w-0 rounded-md border border-input bg-white px-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm";
type SearchResult = { data: DirectoryBank[] | DirectoryDonor[]; hasMore: boolean };
type Status = "idle" | "loading" | "ready" | "error";

function parameters(filters: Filters) {
  const query = new URLSearchParams();
  if (filters.group) query.set("bloodGroup", filters.group);
  if (filters.coordinates && filters.radius !== "region") {
    const [longitude, latitude] = filters.coordinates;
    query.set("lat", String(latitude));
    query.set("lng", String(longitude));
    query.set("radius", filters.radius);
  } else {
    for (const [key, value] of [["state", filters.state], ["dist", filters.district], ["city", filters.city]]) {
      if (value.trim()) query.set(key, value.trim());
    }
  }
  return query;
}

export default function DirectorySearch({ kind }: { kind: "banks" | "donors" }) {
  const tr = usePublicText();
  const banks = kind === "banks";
  const [filters, setFilters] = useState<Filters>(defaults);
  const [searched, setSearched] = useState<Filters>(defaults);
  const [status, setStatus] = useState<Status>(banks ? "loading" : "idle");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<"list" | "map">("list");
  const [locationKey, setLocationKey] = useState(0);
  const [locationFiltersOpen, setLocationFiltersOpen] = useState(false);
  const request = useRef<AbortController>();

  const runSearch = useCallback(async (requested: Filters) => {
    const query = parameters(requested);
    if (!banks && !query.size) {
      setError("Choose a blood group or enter a location to search for donors.");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setStatus("loading");
    setResult(null);
    setSearched(requested);
    try {
      const response = await fetch((banks ? "/api/bloodbank?" : "/api/doner?") + query.toString(), { signal: controller.signal, cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.success !== true || !Array.isArray(data.data)) throw new Error();
      if (!controller.signal.aborted) {
        setResult(data);
        setStatus("ready");
      }
    } catch {
      if (!controller.signal.aborted) {
        setStatus("error");
        setError("Search is temporarily unavailable. Try again.");
      }
    }
  }, [banks]);

  useEffect(() => {
    const url = new URLSearchParams(window.location.search);
    const initial = { ...defaults, group: normalizeBloodGroup(url.get("bloodGroup") ?? url.get("blood")) };
    setFilters(initial);
    if (banks || initial.group) void runSearch(initial);
    return () => request.current?.abort();
  }, [banks, runSearch]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(filters);
  }

  function clear() {
    request.current?.abort();
    setFilters(defaults);
    setLocationKey((key) => key + 1);
    setError("");
    setResult(null);
    setSearched(defaults);
    if (banks) void runSearch(defaults);
    else setStatus("idle");
  }

  const region = (value: Filters) => Array.from(new Set([value.city, value.district, value.state].map((part) => part.trim()).filter(Boolean))).join(", ");
  const appliedLocation = region(searched);
  const appliedRadius = searched.coordinates && searched.radius !== "region" ? tr("Within {0} km", [searched.radius]) : "";
  const hasFilters = Boolean(parameters(filters).size);

  function setRegion(key: "state" | "district" | "city", value: string) {
    setFilters((previous) => ({ ...previous, [key]: value, coordinates: null }));
  }

  const mapped = banks ? (result?.data as DirectoryBank[] | undefined)?.flatMap((bank) =>
    bank.latitude != null && bank.longitude != null ? [{
      id: bank.slug || bank.id,
      type: "BLOODBANK" as const,
      name: bank.organization,
      address: [bank.city, bank.district].filter(Boolean).join(", "),
      latitude: bank.latitude,
      longitude: bank.longitude,
    }] : []) ?? [] : [];

  return (
    <main className="bj-page-compact">
      <div className="bj-container">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="bj-title">{banks ? tr("Find a blood bank") : tr("Find a blood donor")}</h1>
            <p className="bj-description">{banks ? tr("Search approved blood banks by area and blood group. Call the branch to confirm stock before travelling.") : tr("Search available donors by blood group or location. Call the donor to confirm their availability.")}</p>
          </div>
          {banks && <Button asChild size="sm" variant="outline"><Link href="/add-bloodbank">{tr("Register a blood bank")}</Link></Button>}
        </div>

        <form onSubmit={search} className="bj-surface p-3" aria-label={tr("Directory filters")}>
          <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-end gap-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_minmax(0,10rem)] lg:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_minmax(0,10rem)_auto] lg:gap-x-3">
            <div className="min-w-0 space-y-1">
              <Label htmlFor="directory-group">{tr("Blood group")}</Label>
              <select id="directory-group" className={selectClass} value={filters.group} onChange={(event) => setFilters({ ...filters, group: event.target.value })}>
                <option value="">{banks ? tr("All blood groups") : tr("Any blood group")}</option>
                {BLOOD_GROUPS.map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="directory-location">{tr("Location")}</Label>
              <LocationSelector key={locationKey} inputId="directory-location" compact placeholder="Search a city or area" onLocationSelect={(data) => {
                setFilters((previous) => ({
                  ...previous, state: data.state, district: data.district, city: data.city,
                  coordinates: data.coordinates?.every(Number.isFinite) ? data.coordinates : null,
                }));
              }} />
            </div>
            <div className="min-w-0 space-y-1">
              <Label htmlFor="directory-radius">{tr("Distance")}</Label>
              <select id="directory-radius" className={selectClass} value={filters.coordinates ? filters.radius : "region"} disabled={!filters.coordinates} onChange={(event) => setFilters({ ...filters, radius: event.target.value })}>
                <option value="region">{tr("Selected region")}</option>
                {[10, 30, 60, 100].map((radius) => <option key={radius} value={radius}>{tr("Within {0} km", [radius])}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:col-span-full lg:col-span-1">
              <Button type="submit" className="min-h-10" disabled={status === "loading"}><Search className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />{status === "loading" ? tr("Searching…") : tr("Search")}</Button>
              <Button type="button" variant="outline" className="min-h-10 gap-1.5 px-2.5" aria-label={tr("Location filters")} title={tr("Location filters")} aria-expanded={locationFiltersOpen} aria-controls="directory-location-filters" onClick={() => setLocationFiltersOpen((open) => !open)}>
                <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="hidden min-[420px]:inline">{tr("Location filters")}</span>
              </Button>
              {hasFilters && <Button type="button" variant="ghost" className="min-h-10 px-2.5" onClick={clear}>{tr("Clear filters")}</Button>}
            </div>
          </div>
          <div id="directory-location-filters" hidden={!locationFiltersOpen} className={locationFiltersOpen ? "mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 sm:grid-cols-3" : undefined}>
            {(["state", "district", "city"] as const).map((key) => <div key={key} className="min-w-0 space-y-1">
              <Label htmlFor={"directory-" + key}>{tr(regionLabels[key])}</Label>
              <Input id={"directory-" + key} value={filters[key]} onChange={(event) => setRegion(key, event.target.value)} maxLength={120} />
            </div>)}
          </div>
        </form>

        <section className="mt-3" aria-label={tr("Search results")} aria-busy={status === "loading"}>
          {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
            {tr(error)}{status === "error" && <Button size="sm" variant="outline" onClick={() => void runSearch(searched)}>{tr("Try again")}</Button>}
          </div>}
          {status === "idle" && !error && <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">{tr("Choose a blood group or location to see available donors.")}</p>}
          {status === "loading" && <p role="status" className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">{tr("Searching the directory…")}</p>}
          {status === "ready" && result && <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm font-medium text-slate-700">
                {result.hasMore ? tr("First {0} results", [PUBLIC_SEARCH_LIMIT]) : tr(result.data.length === 1 ? "{0} result" : "{0} results", [result.data.length])}
                {[searched.group, appliedLocation, appliedRadius].filter(Boolean).map((value, index) => <span key={index} className="break-words"> · {value}</span>)}
              </p>
              {banks && mapped.length > 0 && <div className="flex gap-1">
                <Button variant={view === "list" ? "default" : "outline"} size="sm" aria-pressed={view === "list"} onClick={() => setView("list")}><List className="mr-1 h-4 w-4" aria-hidden="true" />{tr("List")}</Button>
                <Button variant={view === "map" ? "default" : "outline"} size="sm" aria-pressed={view === "map"} onClick={() => setView("map")}><Map className="mr-1 h-4 w-4" aria-hidden="true" />{tr("Map")}</Button>
              </div>}
            </div>
            {result.hasMore && <p className="mb-3 text-sm text-slate-600">{tr("Narrow the location or blood group to see more specific results.")}</p>}
            {banks ? view === "map" && mapped.length > 0 ? (
              <><div className="h-80 sm:h-96"><BankMap items={mapped} /></div>{mapped.length < result.data.length && <p className="mt-2 text-sm text-slate-600">{tr("Banks without map coordinates are available in the list.")}</p>}</>
            ) : <AllBloodBank filterData={result.data as DirectoryBank[]} /> : (
              <BloodDoner filterData={result.data as DirectoryDonor[]} bloodGroup={searched.group} />
            )}
          </>}
        </section>
      </div>
    </main>
  );
}
