"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelDialogContent } from "@/components/custom/bloodbank-panel/PanelDialog";

import React, { useEffect, useRef, useState } from "react";
import type { IScannerControls } from "@zxing/browser";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";

type BarcodeScanButtonProps = {
  onScan: (value: string) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
};

export default function BarcodeScanButton({ onScan, disabled, className, label = "Scan" }: BarcodeScanButtonProps) {
  const tr = usePanelText();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!open) {
      setError(null);
      setManualCode("");
      return;
    }

    let cancelled = false;
    let video: HTMLVideoElement | null = null;
    let stream: MediaStream | undefined;
    let controls: IScannerControls | undefined;

    const stopCamera = () => {
      controls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
      if (video && video.srcObject === stream) video.srcObject = null;
    };

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(tr("Camera access denied or unavailable. Enter barcode manually."));
        return;
      }

      try {
        const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
          import("@zxing/browser"),
          import("@zxing/library"),
        ]);
        if (cancelled) return;

        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stopCamera();
          return;
        }

        video = videoRef.current;
        if (!video) {
          stopCamera();
          return;
        }
        video.srcObject = stream;
        const formats = [
          BarcodeFormat.CODE_128,
          BarcodeFormat.CODE_39,
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.QR_CODE,
        ];
        const reader = new BrowserMultiFormatReader(new Map([[DecodeHintType.POSSIBLE_FORMATS, formats]]));
        controls = await reader.decodeFromVideoElement(video, (result, _error, scan) => {
          if (!cancelled) {
            const raw = result?.getText().trim();
            if (raw) {
              scan.stop();
              onScanRef.current(raw);
              setOpen(false);
              toast({ title: tr("Barcode scanned"), description: raw });
            }
          }
        });
        if (cancelled) stopCamera();
      } catch {
        stopCamera();
        if (!cancelled) setError(tr("Camera access denied or unavailable. Enter barcode manually."));
      }
    })();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, tr]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={className ?? "rounded-xl h-10 gap-1.5"}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <ScanLine className="h-4 w-4" aria-hidden />
        {tr(label)}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <PanelDialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{tr("Scan barcode")}</DialogTitle>
            <DialogDescription>{tr("Point the camera at the bag label. Scan closes automatically.")}</DialogDescription>
          </DialogHeader>
          {error ? (
            <p className="text-sm text-amber-900 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">{error}</p>
          ) : (
            <div className="rounded-xl overflow-hidden border border-gray-200 bg-black aspect-[4/3]">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            </div>
          )}
          <form className="flex items-end gap-2" onSubmit={(event) => {
            event.preventDefault();
            const code = manualCode.trim();
            if (!code) return;
            onScan(code);
            setOpen(false);
          }}>
            <label className="min-w-0 flex-1 text-sm font-medium">
              {tr("Barcode")}
              <input className="mt-1 h-9 w-full rounded-md border px-2" value={manualCode} onChange={(event) => setManualCode(event.target.value)} />
            </label>
            <Button type="submit" size="sm" disabled={!manualCode.trim()}>{tr("Use code")}</Button>
          </form>
        </PanelDialogContent>
      </Dialog>
    </>
  );
}
