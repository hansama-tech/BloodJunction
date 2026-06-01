"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";

type BarcodeScanButtonProps = {
  onScan: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export default function BarcodeScanButton({ onScan, disabled, className }: BarcodeScanButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setError(null);
      return;
    }

    let cancelled = false;

    (async () => {
      if (typeof window === "undefined" || !("BarcodeDetector" in window)) {
        setError("Barcode scan is not supported in this browser. Type the code manually.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        const detector = new (window as any).BarcodeDetector({
          formats: ["code_128", "code_39", "ean_13", "ean_8", "qr_code"],
        });

        const tick = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes[0]?.rawValue?.trim();
            if (raw) {
              onScan(raw);
              setOpen(false);
              toast({ title: "Barcode scanned", description: raw });
              return;
            }
          } catch {
            /* ignore frame errors */
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        setError("Camera access denied or unavailable. Enter barcode manually.");
      }
    })();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, onScan, stopCamera]);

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
        Scan
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Scan barcode</DialogTitle>
            <DialogDescription>Point the camera at the bag label. Scan closes automatically.</DialogDescription>
          </DialogHeader>
          {error ? (
            <p className="text-sm text-amber-900 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">{error}</p>
          ) : (
            <div className="rounded-xl overflow-hidden border border-gray-200 bg-black aspect-[4/3]">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
