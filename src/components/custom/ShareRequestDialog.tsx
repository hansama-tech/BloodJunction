import { usePublicText } from "@/lib/public-page-text";
import TranslatedText from "@/components/custom/TranslatedText";
import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Share2, Download, MessageSquare, Twitter, Copy, Check, Loader2 } from "lucide-react";
import { toPng } from "html-to-image";
import RequestImageCard from "./RequestImageCard";
import { toast } from "../ui/use-toast";

interface ShareRequestDialogProps {
  request: any;
  trigger?: React.ReactNode;
}

const ShareRequestDialog = ({ request, trigger }: ShareRequestDialogProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const uiText = usePublicText();
  const [copied, setCopied] = useState(false);
  const publicLink = () => new URL("/?requestId=" + encodeURIComponent(request.id), window.location.origin).href;

  const generateImage = async () => {
    if (!cardRef.current) return null;
    setIsGenerating(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        skipFonts: true,
        pixelRatio: 2, // High resolution
        quality: 1,
      });
      return dataUrl;
    } catch (err) {
      console.error("Failed to generate image", err);
      toast({
        title: uiText("Generation Failed"),
        description: uiText("Could not create the share card image."),
        variant: "destructive",
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = async () => {
    const dataUrl = await generateImage();
    if (dataUrl) {
      const link = document.createElement("a");
      link.download = `blood-request-${request.bloodGroup}-${request.patientName.replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
      toast({
        title: uiText("Card Downloaded"),
        description: uiText("You can now share this image manually."),
      });
    }
  };

  const detailsText = () => [
    uiText(request.priorityType?.toLowerCase() === "urgent" ? "Urgent blood request" : "Blood request"),
    uiText("Patient Name") + ": " + request.patientName,
    uiText("Blood group") + ": " + request.bloodGroup,
    uiText("Location") + ": " + [request.city, request.hospitalAddress].filter(Boolean).join(", "),
    uiText("Required By") + ": " + request.needDate,
    uiText("Contact") + ": " + request.mobileNo,
    publicLink(),
  ].join("\n");

  const shareToWhatsApp = () => {
    const message = detailsText();
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(detailsText());
      setCopied(true);
      toast({ title: uiText("Request details copied") });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: uiText("Could not copy the details"), description: uiText("You can download the request card instead."), variant: "destructive" });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold border-blue-100 text-blue-600 hover:bg-blue-50">
            <Share2 size={14} /> <TranslatedText text={"Share"} />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto rounded-xl p-4 sm:max-w-lg">
        <div className="bg-white overflow-hidden">
          <DialogHeader className="mb-4 text-left">
            <DialogTitle className="text-2xl font-black text-gray-900 flex items-center gap-2 uppercase tracking-tight">
              <div className="p-2 bg-red-100 text-primary rounded-xl">
                <Share2 size={20} />
              </div>
              <TranslatedText text={"Share Request"} />
            </DialogTitle>
            <DialogDescription className="text-gray-500 font-medium pt-1">
              <TranslatedText text={"Help save a life by sharing this request with your network."} />
            </DialogDescription>
          </DialogHeader>

          {/* Hidden Card for Image Generation (Off-screen) */}
          <div className="absolute top-[-9999px] left-[-9999px]" aria-hidden="true">
            <RequestImageCard ref={cardRef} data={request} />
          </div>

          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <p className="break-words font-semibold text-slate-950">{request.patientName} · {request.bloodGroup}</p>
            <p className="break-words text-slate-600">{[request.hospitalAddress, request.city].filter(Boolean).join(", ")}</p>
          </div>

          <div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <Button 
                onClick={shareToWhatsApp}
                className="bg-green-500 hover:bg-green-600 text-white rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider shadow-lg shadow-green-100 transition-all hover:-translate-y-1 block sm:flex"
              >
                <div className="p-2 bg-white/20 rounded-xl">
                  <MessageSquare size={20} />
                </div>
                WhatsApp
              </Button>
              <Button 
                variant="outline"
                className="border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={copyDetails}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  {copied ? <Check size={20} className="text-green-500" /> : <Copy size={20} />}
                </div>
                <TranslatedText text={"Copy Info"} />
              </Button>
              <Button 
                variant="outline"
                className="border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(publicLink())}&text=${encodeURIComponent(`Blood request for ${request.bloodGroup} in ${request.city}`)}`, "_blank", "noopener,noreferrer")}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  <Twitter size={20} className="text-blue-400" />
                </div>
                Twitter
              </Button>
              <Button 
                variant="outline"
                className="border-blue-100 bg-blue-50/50 hover:bg-blue-50 text-blue-700 rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicLink())}`, "_blank", "noopener,noreferrer")}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm border border-blue-50">
                  <Share2 size={20} className="text-blue-600" />
                </div>
                Facebook
              </Button>
              <Button 
                disabled={isGenerating}
                variant="outline"
                className="border-red-100 bg-red-50/50 hover:bg-red-50 text-primary rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={downloadImage}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm border border-red-50">
                  {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                </div>
                <TranslatedText text={"Get Card"} />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareRequestDialog;
