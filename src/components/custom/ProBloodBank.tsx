import { usePanelText } from "@/lib/bloodbank-panel-text";
import { PanelDialogContent, PanelDialogFooter } from "@/components/custom/bloodbank-panel/PanelDialog";
import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Image from "next/image";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Package, Save, History, Pencil, CheckCircle2, RefreshCw, TestTube2, PenLine } from "lucide-react";
import type { BloodBankInventoryMode } from "@/lib/bloodbank-inventory";
import axios from "axios";
import { toast } from "../ui/use-toast";
import { format } from "date-fns";
import LocationSelector from "@/components/custom/LocationSelector";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";

const ProBloodBank = (props: any) => {
  const tr = usePanelText(props.compact === true);
  const compact = props.compact === true;
  const [bloodBankData, setBloodBanksData] = useState(props.bloodBanks);
  const [loading, setLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [liveStockError, setLiveStockError] = useState<Record<string, boolean>>({});
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);
  const [liveStockByBankId, setLiveStockByBankId] = useState<Record<string, Record<string, number>>>({});
  const [liveStockLoading, setLiveStockLoading] = useState<Record<string, boolean>>({});
  const [modeSavingId, setModeSavingId] = useState<string | null>(null);
  // Stores location data per blood bank id for the edit dialog
  const [editLocationData, setEditLocationData] = useState<Record<string, any>>({});

  const inventoryModeOf = (bank: any): BloodBankInventoryMode =>
    String(bank?.inventoryMode ?? "MANUAL").toUpperCase() === "UNITS" ? "UNITS" : "MANUAL";

  const fetchLiveStock = useCallback(async (bankId: string) => {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setLiveStockLoading((prev) => ({ ...prev, [bankId]: true }));
    setLiveStockError((prev) => ({ ...prev, [bankId]: false }));
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/inventory/live`, { headers });
      if (res.data?.success && res.data?.data) {
        setLiveStockByBankId((prev) => ({ ...prev, [bankId]: res.data.data }));
      }
    } catch {
      setLiveStockError((prev) => ({ ...prev, [bankId]: true }));
    } finally {
      setLiveStockLoading((prev) => ({ ...prev, [bankId]: false }));
    }
  }, []);

  useEffect(() => {
    setBloodBanksData(props.bloodBanks);
  }, [props.bloodBanks]);

  useEffect(() => {
    for (const b of bloodBankData || []) {
      if (b?.id && inventoryModeOf(b) === "UNITS") {
        fetchLiveStock(b.id);
      }
    }
  }, [bloodBankData, fetchLiveStock]);

  const stockCountFor = (bank: any, stockKey: string) => {
    if (inventoryModeOf(bank) === "UNITS") {
      return liveStockByBankId[bank.id]?.[stockKey] ?? 0;
    }
    return bank?.[stockKey] ?? 0;
  };

  const setInventoryMode = async (bankId: string, mode: BloodBankInventoryMode) => {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setModeSavingId(bankId);
    try {
      const res = await axios.patch(`/api/bloodbank/${bankId}`, { inventoryMode: mode }, { headers });
      if (res.data?.success) {
        setBloodBanksData((prev: any) =>
          prev.map((bank: any) => (bank.id === bankId ? { ...bank, ...res.data.data } : bank))
        );
        if (mode === "UNITS") await fetchLiveStock(bankId);
        toast({
          title: mode === "UNITS" ? tr("Unit-based inventory") : tr("Manual inventory"),
          description:
            mode === "UNITS"
              ? tr("Stock counts follow AVAILABLE units from the Units tab.")
              : tr("You can edit stock numbers by hand; unit status changes also update these fields."),
        });
      }
    } catch (error: any) {
      toast({
        title: tr("Could not change mode"),
        description: error?.response?.data?.message || tr("Try again."),
        variant: "destructive",
      });
    } finally {
      setModeSavingId(null);
    }
  };

  const bloodGroups = [
    { key: "stockAplus", label: "A+" },
    { key: "stockAminus", label: "A-" },
    { key: "stockBplus", label: "B+" },
    { key: "stockBminus", label: "B-" },
    { key: "stockABplus", label: "AB+" },
    { key: "stockABminus", label: "AB-" },
    { key: "stockOplus", label: "O+" },
    { key: "stockOminus", label: "O-" },
  ];

  const handleInventoryUpdate = async (id: string, formData: any) => {
    setLoading(true);
    try {
      const response = await axios.patch(`/api/bloodbank/${id}/inventory`, formData, {
        headers: bearerAuthHeaders(),
      });
      if (response.data.success) {
        setBloodBanksData((prev: any) =>
          prev.map((bank: any) =>
            bank.id === id ? { ...bank, ...response.data.data } : bank
          )
        );
        toast({
          title: tr("Inventory Updated"),
          description: tr("Blood stock levels have been successfully updated."),
        });
      }
    } catch (error) {
      toast({
        title: tr("Update Failed"),
        description: tr("Could not update inventory levels."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditBloodBank = async (id: string, formData: any) => {
    setEditLoading(true);
    try {
      const response = await axios.patch(`/api/bloodbank/${id}`, formData, {
        headers: bearerAuthHeaders(),
      });
      if (response.data.success) {
        setBloodBanksData((prev: any) =>
          prev.map((bank: any) =>
            bank.id === id ? { ...bank, ...response.data.data } : bank
          )
        );
        toast({
          title: tr("Blood Bank Updated ✅"),
          description: tr("Your blood bank details have been successfully updated."),
        });
      }
    } catch (error: any) {
      toast({
        title: tr("Update Failed"),
        description: error?.response?.data?.message || tr("Could not update blood bank details."),
        variant: "destructive",
      });
    } finally {
      setEditLoading(false);
    }
  };

  const fetchInventoryHistory = async (id: string) => {
    setHistoryLoading(true);
    setHistoryError(false);
    setHistoryLogs([]);
    try {
      const res = await axios.get(`/api/bloodbank/${id}/inventory/history`, {
        headers: bearerAuthHeaders(),
      });
      setHistoryLogs(res.data?.data || []);
    } catch {
      setHistoryError(true);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {!compact && <div className="flex flex-col gap-3 mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{tr("Your Registered Blood Banks")}</h2>
        <p className="text-sm text-gray-600 max-w-3xl">
          {tr("Choose") + " "}<strong>{tr("Manual")}</strong>{" " + tr("to type stock numbers, or") + " "}<strong>{tr("From units")}</strong>{" " + tr("to show live counts from AVAILABLE bags on the Units tab (recommended).")}
        </p>
      </div>}

      {bloodBankData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v1H9V7zm5 0h1v1h-1V7zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{tr("No Blood Banks Found")}</h3>
          <p className="text-gray-500">{tr("You haven't registered any blood bank locations.")}</p>
        </div>
      ) : (
        <div className={compact ? "grid gap-3" : "grid grid-cols-1 gap-6 xl:grid-cols-2"}>
          {bloodBankData?.map((e: any, idx: number) => (
            <div
              key={e.id}
              className={compact ? "min-w-0 rounded-lg border border-slate-200 bg-white" : "bg-white rounded-3xl border border-gray-100 soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative group transition-all duration-300"}
            >
              {!compact && <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  src={whyBlood}
                  alt={tr("Blood Bank")}
                  fill
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent sm:hidden"></div>
                <div className="absolute bottom-4 left-4 sm:hidden">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${e.status === 'Approved' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'}`}>
                    {e.status || tr("Pending")}
                  </span>
                </div>
              </div>}

              <div className={compact ? "flex min-w-0 flex-col gap-2.5 p-3" : "p-6 flex flex-col gap-3 flex-1"}>
                {!compact && <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                    {e.organization}
                  </h3>
                  <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${e.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {e.status || tr("Pending")}
                  </span>
                </div>}

                {!compact && <div className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-primary mt-0.5">📍</span>
                  <p className="leading-tight">
                    <span className="font-medium text-gray-800">{e.address}</span><br />
                    {e.city}, {e.district}<br />
                    {e.state} - {e.pincode}
                  </p>
                </div>}

                {!compact && <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-primary">☎️</span>
                  <span className="font-medium">{e.mobileNo}</span>
                </div>}

                <div className={compact ? "flex flex-col gap-1.5" : "mt-2 rounded-2xl border border-gray-100 bg-gray-50/80 p-3 flex flex-col gap-2"}>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{tr("Inventory source")}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-gray-200 bg-white p-0.5">
                      <button
                        type="button"
                        disabled={modeSavingId === e.id}
                        onClick={() => setInventoryMode(e.id, "MANUAL")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          inventoryModeOf(e) === "MANUAL"
                            ? "bg-primary text-white"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <PenLine size={12} />
                        {tr("Manual")}
                      </button>
                      <button
                        type="button"
                        disabled={modeSavingId === e.id}
                        onClick={() => setInventoryMode(e.id, "UNITS")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          inventoryModeOf(e) === "UNITS"
                            ? "bg-primary text-white"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <TestTube2 size={12} />
                        {tr("From units")}
                      </button>
                    </div>
                    {inventoryModeOf(e) === "UNITS" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-xl h-8 gap-1.5 text-xs font-bold"
                        disabled={liveStockLoading[e.id]}
                        onClick={() => fetchLiveStock(e.id)}
                      >
                        <RefreshCw size={12} className={liveStockLoading[e.id] ? "animate-spin" : ""} />
                        {tr("Refresh")}
                      </Button>
                    ) : null}
                  </div>
                  <p className="text-xs text-gray-600">
                    {inventoryModeOf(e) === "UNITS"
                      ? tr("Counts = AVAILABLE units only. Use Units tab → mark bags Available / Issue.")
                      : tr("Edit numbers below. Unit Available/Issue also updates these fields.")}
                  </p>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {/* Manage Inventory Dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={inventoryModeOf(e) === "UNITS"}
                        className="rounded-xl gap-2 border-red-100 text-primary hover:bg-red-50 hover:border-red-200 transition-all font-bold disabled:opacity-50"
                      >
                        <Package size={14} />
                        {tr("Manage Inventory")}
                      </Button>
                    </DialogTrigger>
                    <PanelDialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                          <Package className="text-primary" />
                          {tr("Update Blood Stock")}
                        </DialogTitle>
                        <DialogDescription className="text-gray-500">
                          {tr("Update the available units for each blood group for") + " "}<b>{e.organization}</b>.
                        </DialogDescription>
                      </DialogHeader>
                      <form action={(formData) => {
                        const data: any = {};
                        bloodGroups.forEach(g => {
                          data[g.key] = formData.get(g.key);
                        });
                        handleInventoryUpdate(e.id, data);
                      }}>
                        <div className="grid grid-cols-2 gap-2.5 py-2">
                          {bloodGroups.map((group) => (
                            <div key={group.key} className="flex flex-col gap-2">
                              <Label htmlFor={group.key} className="font-bold text-gray-700 ml-1">
                                {group.label}{" " + tr("Units")}
                              </Label>
                              <Input
                                id={group.key}
                                name={group.key}
                                type="number"
                                min={0}
                                defaultValue={stockCountFor(e, group.key)}
                                className="rounded-xl border-gray-200 focus:ring-primary h-11"
                              />
                            </div>
                          ))}
                        </div>
                        <PanelDialogFooter className="mt-4">
                          <Button type="submit" disabled={loading} className="w-full rounded-xl h-12 bg-primary hover:bg-red-700 font-bold gap-2">
                            {loading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" /> : <Save size={18} />}
                            {tr("SAVE CHANGES")}
                          </Button>
                        </PanelDialogFooter>
                      </form>
                    </PanelDialogContent>
                  </Dialog>

                  {/* Inventory History Dialog */}
                  <Dialog
                    onOpenChange={(open) => {
                      if (open) fetchInventoryHistory(e.id);
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="rounded-xl gap-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-all font-bold">
                        <History size={14} />
                        {tr("History")}
                      </Button>
                    </DialogTrigger>
                    <PanelDialogContent className="sm:max-w-[520px]">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                          <History className="text-gray-700" />
                          {tr("Inventory History")}
                        </DialogTitle>
                        <DialogDescription className="text-gray-500">
                          {tr("Recent stock updates for") + " "}<b>{e.organization}</b>.
                        </DialogDescription>
                      </DialogHeader>

                      {historyLoading ? (
                        <PanelState loading>{tr("Loading inventory history…")}</PanelState>
                      ) : historyError ? (
                        <PanelState retry={() => fetchInventoryHistory(e.id)}>{tr("Could not load inventory history.")}</PanelState>
                      ) : historyLogs.length === 0 ? (
                        <PanelState>{tr("No inventory updates yet.")}</PanelState>
                      ) : (
                        <div className="mt-4 flex flex-col gap-3">
                          {historyLogs.map((log: any) => (
                            <div key={log.id} className="rounded-2xl border border-gray-100 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-bold text-gray-900">{tr("Stock updated")}</p>
                                <p className="text-xs text-gray-500">
                                  {log.createdAt ? format(new Date(log.createdAt), "MMM dd, p") : ""}
                                </p>
                              </div>
                              <div className="mt-3 grid grid-cols-1 gap-2 text-xs">
                                {Object.entries(log.changes || {}).map(([k, v]: any) => (
                                  <div key={k} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                                    <span className="font-bold text-gray-700">{k}</span>
                                    <span className="font-semibold text-gray-900">
                                      {v?.from ?? "-"} → {v?.to ?? "-"}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </PanelDialogContent>
                  </Dialog>

                  {/* Edit Blood Bank Dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="rounded-xl gap-2 border-blue-100 text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all font-bold">
                        <Pencil size={14} />
                        {tr("Edit Details")}
                      </Button>
                    </DialogTrigger>
                    <PanelDialogContent className="sm:max-w-[600px]">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                          <Pencil className="text-blue-600" />
                          {tr("Edit Blood Bank")}
                        </DialogTitle>
                        <DialogDescription className="text-gray-500">
                          {tr("Update the details for") + " "}<b>{e.organization}</b>.
                        </DialogDescription>
                      </DialogHeader>
                      <form
                        onSubmit={(ev) => {
                          ev.preventDefault();
                          const fd = new FormData(ev.currentTarget);
                          const loc = editLocationData[e.id] || {};
                          const data = {
                            organization: fd.get("organization"),
                            address: fd.get("address"),
                            city: loc.city || e.city,
                            district: loc.district || e.district,
                            state: loc.state || e.state,
                            pincode: loc.pincode || e.pincode,
                            fullAddress: loc.fullAddress || e.fullAddress || null,
                            latitude: loc.latitude ?? e.latitude ?? null,
                            longitude: loc.longitude ?? e.longitude ?? null,
                            mobileNo: fd.get("mobileNo"),
                            altMobileNo: fd.get("altMobileNo"),
                            email: fd.get("email"),
                            website: fd.get("website"),
                            serviceTime: fd.get("serviceTime"),
                            slug: String(fd.get("slug") ?? "").trim() || null,
                          };
                          handleEditBloodBank(e.id, data);
                        }}
                      >
                        <div className="grid gap-3 py-2">

                          {/* Organization Name */}
                          <div className="flex flex-col gap-1.5">
                            <Label className="font-bold text-gray-700">{tr("Organization Name") + " "}<span className="text-red-500">*</span></Label>
                            <Input name="organization" defaultValue={e.organization} required className="rounded-xl border-gray-200 h-11" />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <Label className="font-bold text-gray-700">{tr("Public friendly URL")}</Label>
                            <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden h-11 bg-gray-50">
                              <span className="px-3 text-xs text-gray-500 font-semibold shrink-0">/blood-bank/</span>
                              <Input
                                name="slug"
                                defaultValue={e.slug ?? ""}
                                placeholder={tr("red-cross-ahmedabad")}
                                className="border-0 rounded-none h-11 bg-white focus-visible:ring-0"
                              />
                            </div>
                            <p className="text-xs text-gray-500">
                              {tr("Letters, numbers, hyphens. Leave empty to use ID.")}{" "}
                              <Link href={bloodBankPublicPath(e)} className="text-primary font-semibold underline" target="_blank">
                                {tr("View public page")}
                              </Link>
                            </p>
                          </div>

                          {/* Location Selector */}
                          <div className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3" style={{ zIndex: 60 }}>
                            <Label className="text-gray-900 font-bold text-base block mb-3">
                              {tr("Search Regional Area") + " "}<span className="text-red-500">*</span>
                            </Label>
                            <div style={{ position: 'relative', zIndex: 61 }}>
                              <LocationSelector
                                panel={compact}
                                defaultAddress={e.fullAddress || `${e.city}, ${e.district}, ${e.state}`}
                                onLocationSelect={(data) => {
                                  setEditLocationData(prev => ({
                                    ...prev,
                                    [e.id]: {
                                      city: data.city,
                                      district: data.district,
                                      state: data.state,
                                      pincode: data.pincode,
                                      fullAddress: data.fullAddress,
                                      latitude: data.coordinates?.[1] ?? null,
                                      longitude: data.coordinates?.[0] ?? null,
                                    }
                                  }));
                                }}
                              />
                            </div>
                            <p className="text-sm text-blue-800 mt-3 font-medium flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" />{" " + tr("Auto-fills State, District, City & Pincode.")}
                            </p>
                            {/* Auto-fill preview */}
                            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                              {[
                                { label: "State", val: editLocationData[e.id]?.state || e.state },
                                { label: "District", val: editLocationData[e.id]?.district || e.district },
                                { label: "City", val: editLocationData[e.id]?.city || e.city },
                                { label: "Pincode", val: editLocationData[e.id]?.pincode || e.pincode },
                              ].map(f => (
                                <div key={f.label} className="bg-white rounded-xl px-3 py-2 border border-blue-100">
                                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{f.label}</p>
                                  <p className="font-semibold text-gray-800 text-sm mt-0.5">{f.val || <span className="text-gray-400 font-normal">-</span>}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Precise Address */}
                          <div className="flex flex-col gap-1.5">
                            <Label className="font-bold text-gray-700">{tr("Precise Address (Building, Street...)") + " "}<span className="text-red-500">*</span></Label>
                            <Textarea name="address" defaultValue={e.address} required className="rounded-xl border-gray-200 min-h-[80px] p-3" />
                          </div>

                          {/* Mobile & Alt Mobile */}
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <Label className="font-bold text-gray-700">{tr("Mobile No.") + " "}<span className="text-red-500">*</span></Label>
                              <Input name="mobileNo" defaultValue={e.mobileNo} required className="rounded-xl border-gray-200 h-11" />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label className="font-bold text-gray-700">{tr("Alt. Mobile No.")}</Label>
                              <Input name="altMobileNo" defaultValue={e.altMobileNo || ""} className="rounded-xl border-gray-200 h-11" />
                            </div>
                          </div>

                          {/* Email & Website */}
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <Label className="font-bold text-gray-700">{tr("Email")}</Label>
                              <Input name="email" type="email" defaultValue={e.email || ""} className="rounded-xl border-gray-200 h-11" />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <Label className="font-bold text-gray-700">{tr("Website")}</Label>
                              <Input name="website" defaultValue={e.website || ""} placeholder="https://..." className="rounded-xl border-gray-200 h-11" />
                            </div>
                          </div>

                          {/* Service Time */}
                          <div className="flex flex-col gap-1.5">
                            <Label className="font-bold text-gray-700">{tr("Service Hours")}</Label>
                            <Input name="serviceTime" defaultValue={e.serviceTime || ""} placeholder={tr("e.g. 24/7 or 9:00 AM - 6:00 PM")} className="rounded-xl border-gray-200 h-11" />
                          </div>
                        </div>

                        <PanelDialogFooter className="mt-2">
                          <Button type="submit" disabled={editLoading} className="w-full rounded-xl h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2">
                            {editLoading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" /> : <Save size={18} />}
                            {tr("SAVE DETAILS")}
                          </Button>
                        </PanelDialogFooter>
                      </form>
                    </PanelDialogContent>
                  </Dialog>
                </div>

                {inventoryModeOf(e) === "MANUAL" && e.lastStockUpdate ? (
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 mt-1">
                    <History size={10} />
                    {tr("Last manual update:") + " "}{format(new Date(e.lastStockUpdate), "MMM dd, p")}
                  </div>
                ) : null}
                {inventoryModeOf(e) === "UNITS" && liveStockError[e.id] && (
                  <PanelState retry={() => fetchLiveStock(e.id)}>{tr("Could not load stock from tracked bags.")}</PanelState>
                )}
                {inventoryModeOf(e) === "UNITS" && !liveStockError[e.id] ? (
                  <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-semibold">
                    <TestTube2 size={10} />
                    {tr("Live from AVAILABLE units")}
                    {liveStockLoading[e.id] ? tr(" · updating…") : ""}
                  </div>
                ) : null}

                {inventoryModeOf(e) === "UNITS" && liveStockLoading[e.id] && !liveStockByBankId[e.id] ? (
                  <PanelState loading>{tr("Loading stock…")}</PanelState>
                ) : inventoryModeOf(e) === "MANUAL" || (liveStockByBankId[e.id] && !liveStockError[e.id]) ? (
                <>
                {/* Low stock helper */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {bloodGroups
                    .filter((g) => stockCountFor(e, g.key) <= 2)
                    .slice(0, 4)
                    .map((g) => (
                      <span key={g.key} className="text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-100 px-2 py-1 rounded-lg">
                        {tr("Low:") + " "}{g.label} ({stockCountFor(e, g.key)})
                      </span>
                    ))}
                </div>

                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {bloodGroups.map((g) => (
                    <div
                      key={g.key}
                      className="rounded-lg bg-gray-50 border border-gray-100 px-2 py-1 text-center"
                      title={g.label}
                    >
                      <p className="text-[9px] font-bold text-gray-400">{g.label}</p>
                      <p className="text-sm font-black text-gray-900 tabular-nums">{stockCountFor(e, g.key)}</p>
                    </div>
                  ))}
                </div>
                </>
                ) : null}

                <div className="mt-auto pt-3 border-t border-gray-100 flex flex-col gap-1.5 text-xs text-gray-500">
                  <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-100 transition-colors hover:bg-white hover:border-red-100">
                    <span className="text-primary">⌛️</span>
                    <span className="font-semibold text-gray-700 uppercase tracking-tighter">{tr("Hours:")}</span> {e.serviceTime || '24/7'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProBloodBank;

// {
//   bloodBankData.length==0?<div className="h-full flex  justify-center">
//   <div className=" text-red-700 h-full items-center text-xl">You Have Not Any BloodBank</div>
// </div>:<>
// </>
// }
