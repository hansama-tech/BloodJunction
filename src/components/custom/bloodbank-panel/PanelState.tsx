import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePanelText } from "@/lib/bloodbank-panel-text";

export function PanelState({ children, loading, retry, retryLabel = "Retry", className }: {
  children: ReactNode;
  loading?: boolean;
  retry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  const tr = usePanelText();
  return (
    <div className={cn("flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-sm", retry ? "border-rose-200 text-rose-900" : "border-slate-200 text-slate-600", className)}>
      <p role={retry ? "alert" : loading ? "status" : undefined} className="min-w-0 break-words">{children}</p>
      {retry && <Button type="button" size="sm" variant="outline" className="h-8 shrink-0" onClick={retry}>{tr(retryLabel)}</Button>}
    </div>
  );
}
