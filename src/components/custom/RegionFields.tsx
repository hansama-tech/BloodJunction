import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegionFields({ fields }: { fields: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}[] }) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
    {fields.map(({ id, label, value, onChange }) => <div key={id} className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} required maxLength={120} />
    </div>)}
  </div>;
}
