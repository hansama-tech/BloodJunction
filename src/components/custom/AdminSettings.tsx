"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Save } from "lucide-react";

const AdminSettings = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<{ ADMIN_NOTIFY_EMAIL: string }>({
    ADMIN_NOTIFY_EMAIL: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/admin/settings");
      if (res.data.success && res.data.data) {
        setSettings({
          ADMIN_NOTIFY_EMAIL: res.data.data.ADMIN_NOTIFY_EMAIL || "",
        });
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to load settings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await axios.post("/api/admin/settings", { settings });
      if (res.data.success) {
        toast({ title: "Settings saved successfully", variant: "default" });
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to save settings", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700">Admin Notification Email</label>
        <p className="text-xs text-gray-500">
          This email will receive alerts when a new Blood Bank registers. You can add multiple emails separated by commas.
        </p>
        <Input
          value={settings.ADMIN_NOTIFY_EMAIL}
          onChange={(e) => setSettings({ ...settings, ADMIN_NOTIFY_EMAIL: e.target.value })}
          placeholder="admin@example.com"
          className="rounded-xl border-gray-200 focus:ring-primary h-12"
        />
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={saveSettings} disabled={saving} className="rounded-xl font-bold bg-primary hover:bg-red-700">
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default AdminSettings;
