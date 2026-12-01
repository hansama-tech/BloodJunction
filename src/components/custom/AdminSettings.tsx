"use client";
import { usePublicText } from "@/lib/public-page-text";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Save } from "lucide-react";
import { submissionApprovalCategories, type ApprovalCategory, type AutoApprovalSettings } from "@/lib/submission-approval";

const AdminSettings = () => {
  const uiText = usePublicText();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [approval, setApproval] = useState<AutoApprovalSettings | null>(null);
  const [updating, setUpdating] = useState<ApprovalCategory | null>(null);
  const [settings, setSettings] = useState<{ ADMIN_NOTIFY_EMAIL: string }>({
    ADMIN_NOTIFY_EMAIL: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await axios.get("/api/admin/settings");
      if (!res.data.success || !res.data.data) throw new Error("Failed to load settings");
      setSettings({ ADMIN_NOTIFY_EMAIL: res.data.data.ADMIN_NOTIFY_EMAIL || "" });
      setApproval(res.data.data.autoApproval);
    } catch (err) {
      console.error(err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const saveApproval = async (category: ApprovalCategory, enabled: boolean) => {
    setUpdating(category);
    try {
      const { data } = await axios.patch("/api/admin/settings", { category, enabled });
      if (!data.success) throw new Error("Failed to update approval setting.");
      setApproval((current) => current && { ...current, [category]: enabled });
      toast({ title: uiText("Approval setting saved.") });
    } catch {
      toast({ title: uiText("Failed to update approval setting."), variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await axios.post("/api/admin/settings", { settings });
      if (res.data.success) {
        toast({ title: uiText("Settings saved successfully"), variant: "default" });
      }
    } catch (err) {
      console.error(err);
      toast({ title: uiText("Failed to save settings"), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div role="status" aria-label={uiText("Loading…")} className="flex justify-center p-4"><Loader2 className="animate-spin text-primary" /></div>;
  }
  if (loadError) return <div role="alert" className="flex flex-wrap items-center gap-2">
    <p>{uiText("Failed to load settings")}</p>
    <Button size="sm" variant="outline" onClick={fetchSettings}>{uiText("Try again")}</Button>
  </div>;

  return (
    <div className="space-y-6">
      {approval && <section aria-labelledby="publication-settings">
        <h2 id="publication-settings" className="bj-section-title">{uiText("Automatic approval")}</h2>
        <p id="publication-settings-help" className="bj-description">
          {uiText("Changes save immediately and apply only to new submissions. Existing submissions keep their status.")}
        </p>
        <div className="bj-surface mt-3 divide-y divide-slate-200">
          {submissionApprovalCategories.map(({ key, label }) => (
            <label key={key} className="flex min-h-12 items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-950">{uiText(label)}</span>
                <span className="block text-xs text-slate-600">{uiText(approval[key] ? "Publishes directly" : "Requires admin approval")}</span>
              </span>
              <span className="relative flex shrink-0 items-center">
                <input type="checkbox" role="switch" aria-label={uiText(label)} aria-describedby="publication-settings-help"
                  className="peer sr-only" checked={approval[key]} disabled={updating !== null}
                  onChange={(event) => void saveApproval(key, event.target.checked)} />
                <span aria-hidden="true" className="h-6 w-11 rounded-full bg-slate-400 peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-disabled:opacity-60 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
              </span>
            </label>
          ))}
        </div>
      </section>}
      <div className="space-y-2">
        <label htmlFor="admin-notification-email" className="text-sm font-bold text-gray-700">{uiText("Admin Notification Email")}</label>
        <p className="text-xs text-gray-500">
          {uiText("This email will receive alerts when a new Blood Bank registers. You can add multiple emails separated by commas.")}
        </p>
        <Input
          id="admin-notification-email"
          value={settings.ADMIN_NOTIFY_EMAIL}
          onChange={(e) => setSettings({ ...settings, ADMIN_NOTIFY_EMAIL: e.target.value })}
          placeholder="admin@example.com"
          className="rounded-xl border-gray-200 focus:ring-primary h-12"
        />
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={saveSettings} disabled={saving} className="rounded-xl font-bold bg-primary hover:bg-red-700">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {uiText("Save Settings")}
        </Button>
      </div>
    </div>
  );
};

export default AdminSettings;
