import type { ComponentProps } from "react";
import { DialogContent, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

export function PanelDialogContent({ className, closeLabel, ...props }: ComponentProps<typeof DialogContent>) {
  const tr = usePanelText();
  const locale = usePanelLocale();
  return (
    <DialogContent
      lang={locale}
      {...props}
      closeLabel={closeLabel ?? tr("Close")}
      className={cn("max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg p-3 data-[state=open]:animate-none data-[state=closed]:animate-none sm:max-h-[calc(100dvh-2rem)] sm:p-4 [&>*]:min-w-0", className)}
    />
  );
}

export function PanelDialogFooter({ className, ...props }: ComponentProps<typeof DialogFooter>) {
  return <DialogFooter {...props} className={cn("sticky -bottom-3 z-20 -mx-3 gap-2 border-t border-slate-200 bg-white px-3 py-2 sm:-bottom-4 sm:-mx-4 sm:flex-wrap sm:space-x-0 sm:px-4", className)} />;
}
