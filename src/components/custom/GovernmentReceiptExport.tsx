"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import BloodIssueReceiptDocument from "@/components/custom/BloodIssueReceiptDocument";
import ReceiptLangSelect from "@/components/custom/ReceiptLangSelect";
import type { ReceiptPrintData } from "@/lib/blood-issue-receipt-html";
import {
  downloadCombinedReceiptPagesPdf,
  governmentPdfFilename,
} from "@/lib/blood-issue-receipt-pdf";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { type ReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { normalizeReceiptPrintLayout, type ReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";
import ReceiptLayoutSelect from "@/components/custom/ReceiptLayoutSelect";

type ReceiptListItem = {
  id: string;
  receiptNumber: string;
  patientName: string;
  doctorName?: string | null;
  hospitalName?: string | null;
  unitCount: number;
  issuedAt: string;
  collectorName?: string | null;
};

type UnitFilter = "all" | "1" | "2plus";
type SortKey = "newest" | "oldest" | "patient" | "receipt";

function defaultDateRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

function matchesLocalSearch(r: ReceiptListItem, q: string): boolean {
  if (!q) return true;
  const hay = [
    r.receiptNumber,
    r.patientName,
    r.doctorName,
    r.hospitalName,
    r.collectorName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function sortReceipts(rows: ReceiptListItem[], sort: SortKey): ReceiptListItem[] {
  const copy = [...rows];
  copy.sort((a, b) => {
    if (sort === "patient") return a.patientName.localeCompare(b.patientName, "en", { sensitivity: "base" });
    if (sort === "receipt") return a.receiptNumber.localeCompare(b.receiptNumber, "en", { sensitivity: "base" });
    const ta = new Date(a.issuedAt).getTime();
    const tb = new Date(b.issuedAt).getTime();
    return sort === "oldest" ? ta - tb : tb - ta;
  });
  return copy;
}

export default function GovernmentReceiptExport({
  bloodBankId,
  bankName,
  defaultLang,
  defaultPrintLayout = "PER_UNIT",
}: {
  bloodBankId: string;
  bankName: string;
  defaultLang: ReceiptLang;
  defaultPrintLayout?: ReceiptPrintLayout;
}) {
  const tr = usePanelText();
  const locale = usePanelLocale();
  const defaults = defaultDateRange();
  const [fromDate, setFromDate] = useState(defaults.from);
  const [toDate, setToDate] = useState(defaults.to);
  const [lang, setLang] = useState<ReceiptLang>(defaultLang);
  const [printLayout, setPrintLayout] = useState<ReceiptPrintLayout>(
    normalizeReceiptPrintLayout(defaultPrintLayout)
  );

  useEffect(() => {
    setPrintLayout(normalizeReceiptPrintLayout(defaultPrintLayout));
  }, [defaultPrintLayout]);
  const [list, setList] = useState<ReceiptListItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportReceipts, setExportReceipts] = useState<ReceiptPrintData[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [serverSearch, setServerSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState<UnitFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  const fetchList = useCallback(async () => {
    if (!bloodBankId) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setLoading(true);
    setLoadError(false);
    setServerSearch(searchQuery.trim());
    try {
      const res = await axios.get(`/api/bloodbank/${bloodBankId}/issue-receipt`, {
        headers,
        params: {
          from: fromDate,
          to: toDate,
          ...(searchQuery.trim() ? { q: searchQuery.trim() } : {}),
        },
      });
      const rows = res.data?.data ?? [];
      setList(rows);
      setSelectedIds(new Set(rows.map((r: ReceiptListItem) => r.id)));
    } catch {
      setLoadError(true);
      setList([]);
      setSelectedIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [bloodBankId, fromDate, toDate, searchQuery]);

  useEffect(() => {
    setLang(defaultLang);
  }, [defaultLang]);

  useEffect(() => {
    fetchList();
  }, [bloodBankId]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let rows = list.filter((r) => {
      if (unitFilter === "1" && r.unitCount !== 1) return false;
      if (unitFilter === "2plus" && r.unitCount < 2) return false;
      if (serverSearch && q === serverSearch.toLowerCase()) return true;
      return matchesLocalSearch(r, q);
    });
    return sortReceipts(rows, sortKey);
  }, [list, searchQuery, serverSearch, unitFilter, sortKey]);

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelectedIds(new Set(filteredList.map((r) => r.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const toggleAllVisible = () => {
    const visibleIds = filteredList.map((r) => r.id);
    const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        visibleIds.forEach((id) => next.add(id));
        return next;
      });
    }
  };

  const visibleIds = filteredList.map((r) => r.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const runExport = async () => {
    const idsToExport = Array.from(selectedIds).filter((id) =>
      list.some((r) => r.id === id)
    );
    if (idsToExport.length === 0) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      alert(tr("Please log in again."));
      return;
    }
    setExporting(true);
    try {
      const res = await axios.post(
        `/api/bloodbank/${bloodBankId}/issue-receipt/bulk`,
        { receiptIds: idsToExport },
        { headers }
      );
      const full = (res.data?.data ?? []) as ReceiptPrintData[];
      if (full.length === 0) throw new Error("empty");
      setExportReceipts(full);
      await new Promise((r) => setTimeout(r, 600));
      const container = pdfContainerRef.current;
      if (!container) throw new Error("no container");
      const fname = governmentPdfFilename(bankName, fromDate, toDate, lang);
      await downloadCombinedReceiptPagesPdf(container, fname);
      setExportReceipts(null);
    } catch {
      alert(tr("Could not create PDF. Select receipts and try again."));
      setExportReceipts(null);
    } finally {
      setExporting(false);
    }
  };

  const selectedInList = list.filter((r) => selectedIds.has(r.id));
  const totalPages = selectedInList.reduce((n, r) => {
    if (printLayout === "SINGLE_PAGE") return n + 1;
    return n + Math.max(r.unitCount, 1);
  }, 0);

  return (
    <section className="min-w-0 space-y-3 rounded-lg border border-slate-200 bg-white p-3">
      <div>
        <h3 className="text-lg font-black text-gray-900">{tr("Government — receipts (one PDF)")}</h3>
        <p className="text-sm text-gray-600 mt-1">
          {tr("Date range, search/filter, then download") + " "}<strong>{tr("all selected in one PDF")}</strong>{tr(". Layout: one page per bag, or all bags of each receipt on one page.")}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-from" className="text-[11px] font-black text-gray-600">
            {tr("From date")}
          </label>
          <input
            id="gov-from"
            type="date"
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-to" className="text-[11px] font-black text-gray-600">
            {tr("To date")}
          </label>
          <input
            id="gov-to"
            type="date"
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1 min-w-[200px] flex-1">
          <label htmlFor="gov-search" className="text-[11px] font-black text-gray-600">
            {tr("Search")}
          </label>
          <input
            id="gov-search"
            type="search"
            placeholder={tr("Receipt no., patient, hospital, doctor…")}
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold w-full min-w-[180px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchList();
            }}
          />
        </div>
        <Button type="button" variant="outline" className="rounded-xl h-10" onClick={fetchList} disabled={loading}>
          {loading ? tr("Loading…") : tr("Load / search")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-units" className="text-[11px] font-black text-gray-600">
            {tr("Units filter")}
          </label>
          <select
            id="gov-units"
            aria-label={tr("Filter by unit count")}
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold min-w-[130px]"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value as UnitFilter)}
          >
            <option value="all">{tr("All")}</option>
            <option value="1">{tr("1 unit only")}</option>
            <option value="2plus">{tr("2+ units")}</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-sort" className="text-[11px] font-black text-gray-600">
            {tr("Sort")}
          </label>
          <select
            id="gov-sort"
            aria-label={tr("Sort receipts")}
            className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold min-w-[150px]"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
          >
            <option value="newest">{tr("Newest first")}</option>
            <option value="oldest">{tr("Oldest first")}</option>
            <option value="patient">{tr("Patient A–Z")}</option>
            <option value="receipt">{tr("Receipt no.")}</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-lang" className="text-[11px] font-black text-gray-600">
            {tr("PDF language")}
          </label>
          <ReceiptLangSelect id="gov-lang" value={lang} onChange={setLang} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gov-layout" className="text-[11px] font-black text-gray-600">
            {tr("Print layout")}
          </label>
          <ReceiptLayoutSelect id="gov-layout" value={printLayout} onChange={setPrintLayout} />
        </div>
        <Button
          type="button"
          className="h-auto min-h-10 max-w-full whitespace-normal break-words rounded-xl py-2 text-center"
          disabled={exporting || selectedIds.size === 0}
          onClick={runExport}
        >
          {exporting
            ? tr("Building PDF…")
            : tr("Download {0} selected — one PDF (~{1} pages)", [selectedIds.size, totalPages])}
        </Button>
      </div>

      {loading ? (
        <PanelState loading>{tr("Loading receipts…")}</PanelState>
      ) : loadError ? (
        <PanelState retry={fetchList}>{tr("Could not load receipts.")}</PanelState>
      ) : list.length === 0 ? (
        <PanelState>{tr("No receipts — change dates or search and click Load.")}</PanelState>
      ) : filteredList.length === 0 ? (
        <p className="text-sm text-gray-500">
          {tr("No match for filter/search (")}{list.length}{" " + tr("loaded). Clear search or change filters.")}
        </p>
      ) : (
        <div className="rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 px-4 py-2 bg-gray-50 border-b border-gray-100">
            <input
              type="checkbox"
              className="rounded"
              checked={allVisibleSelected}
              onChange={toggleAllVisible}
              aria-label={tr("Select all visible receipts")}
            />
            <span className="text-xs font-bold text-gray-600">
              {filteredList.length}{" " + tr("shown /") + " "}{list.length}{" " + tr("loaded •") + " "}{selectedIds.size}{" " + tr("selected for PDF")}
            </span>
            <div className="ml-auto flex min-w-0 flex-wrap gap-2">
              <Button type="button" variant="outline" className="rounded-lg h-8 text-xs" onClick={selectAllVisible}>
                {tr("Select visible")}
              </Button>
              <Button type="button" variant="outline" className="rounded-lg h-8 text-xs" onClick={clearSelection}>
                {tr("Clear")}
              </Button>
            </div>
          </div>
          <ul className="max-h-72 overflow-y-auto divide-y divide-gray-100">
            {filteredList.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={selectedIds.has(r.id)}
                  onChange={() => toggleOne(r.id)}
                  aria-label={tr("Select {0}", [r.receiptNumber])}
                />
                <span className="font-bold text-red-700 shrink-0 w-[100px]">{r.receiptNumber}</span>
                <span className="font-semibold truncate min-w-0 flex-1">{r.patientName}</span>
                {r.hospitalName ? (
                  <span className="text-gray-500 text-xs truncate max-w-[120px] hidden sm:inline">
                    {r.hospitalName}
                  </span>
                ) : null}
                <span className="text-gray-500 text-xs shrink-0">
                  {r.unitCount}{" " + tr("unit")}{r.unitCount !== 1 ? "s" : ""}
                </span>
                <span className="text-gray-400 text-xs shrink-0">
                  {new Date(r.issuedAt).toLocaleDateString(locale)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {exportReceipts && exportReceipts.length > 0 ? (
        <div ref={pdfContainerRef} className="fixed left-[200vw] top-0 pointer-events-none" aria-hidden>
          {exportReceipts.map((receipt) => (
            <BloodIssueReceiptDocument
              key={receipt.receiptNumber + String(receipt.issuedAt)}
              receipt={receipt}
              lang={lang}
              layout={printLayout}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
