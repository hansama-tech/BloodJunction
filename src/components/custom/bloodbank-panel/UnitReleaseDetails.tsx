import { usePanelText } from "@/lib/bloodbank-panel-text";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  testStatus?: string | null;
  expiryDate?: string | null;
  onSave: (details: { testStatus: string; expiryDate?: string }) => Promise<void>;
};

export function UnitReleaseDetails({ testStatus, expiryDate, onSave }: Props) {
  const tr = usePanelText();
  const [saving, setSaving] = useState(false);
  const expiryDay = expiryDate?.slice(0, 10) ?? "";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const expiry = String(values.get("expiry") ?? "");
    setSaving(true);
    try {
      await onSave({
        testStatus: String(values.get("testStatus")),
        ...(expiry && expiry !== expiryDay ? { expiryDate: new Date(expiry).toISOString() } : {}),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-2 flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        {tr("Test result")}
        <select name="testStatus" defaultValue={testStatus ?? "PENDING"} className="h-8 rounded-md border bg-white px-2">
          <option value="PENDING">{tr("Pending")}</option>
          <option value="PASSED">{tr("Passed")}</option>
          <option value="FAILED">{tr("Failed")}</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-gray-700">
        {tr("Expiry date")}
        <input type="date" name="expiry" defaultValue={expiryDay} className="h-8 rounded-md border bg-white px-2" />
      </label>
      <Button type="submit" size="sm" variant="outline" disabled={saving}>
        {saving ? tr("Saving…") : tr("Save test and expiry")}
      </Button>
    </form>
  );
}
