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
import { Share2, Download, MessageSquare, Twitter, Copy, Check, Loader2, Droplets } from "lucide-react";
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
  const [copied, setCopied] = useState(false);

  const generateImage = async () => {
    if (!cardRef.current) return null;
    setIsGenerating(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2, // High resolution
        quality: 1,
      });
      return dataUrl;
    } catch (err) {
      console.error("Failed to generate image", err);
      toast({
        title: "Generation Failed",
        description: "Could not create the share card image.",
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
        title: "Card Downloaded",
        description: "You can now share this image manually.",
      });
    }
  };

  const shareToWhatsApp = () => {
    const message = `🚨 *URGENT BLOOD REQUIRED* 🚨\n\n*Patient:* ${request.patientName}\n*Group:* ${request.bloodGroup}\n*City:* ${request.city}\n*Hospital:* ${request.hospitalAddress}\n*Donation Date:* ${request.needDate}\n\nPlease contact immediately: ${request.mobileNo}\n\nHelp us spread the word! #BloodJunction #SaveLives`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const copyDetails = () => {
    const details = `URGENT BLOOD REQUIRED\nPatient: ${request.patientName}\nGroup: ${request.bloodGroup}\nLocation: ${request.city}, ${request.hospitalAddress}\nContact: ${request.mobileNo}`;
    navigator.clipboard.writeText(details);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Request details copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold border-blue-100 text-blue-600 hover:bg-blue-50">
            <Share2 size={14} /> Share
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px] p-0 overflow-hidden border-none rounded-3xl">
        <div className="bg-white overflow-hidden">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-2xl font-black text-gray-900 flex items-center gap-2 uppercase tracking-tight">
              <div className="p-2 bg-red-100 text-primary rounded-xl">
                <Share2 size={20} />
              </div>
              Share Request
            </DialogTitle>
            <DialogDescription className="text-gray-500 font-medium pt-1">
              Help save a life by sharing this request with your network.
            </DialogDescription>
          </DialogHeader>

          {/* Hidden Card for Image Generation (Off-screen) */}
          <div className="absolute top-[-9999px] left-[-9999px]" aria-hidden="true">
            <RequestImageCard ref={cardRef} data={request} />
          </div>

          {/* Preview Component */}
          <div className="px-6 py-4">
            <div className="relative group rounded-2xl overflow-hidden border border-gray-100 shadow-xl shadow-red-500/5 aspect-[1.5/1]">
               {/* Scaled down preview */}
               <div className="scale-[0.8] origin-top-left absolute w-[600px] h-[400px]">
                 <RequestImageCard data={request} />
               </div>
               <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2">
                   <Droplets size={12} className="text-primary" /> Visual Preview
                 </div>
               </div>
            </div>
          </div>

          <div className="px-6 pb-8 pt-2">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Share To Platforms</h4>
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
                Copy Info
              </Button>
              <Button 
                variant="outline"
                className="border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={() => window.open(`http://twitter.com/share?text=${encodeURIComponent(`🚨 HELP HELP! Urgent blood needed! Group: ${request.bloodGroup} in ${request.city}. Please help us spread the word! #BloodJunction`)}`, '_blank')}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  <Twitter size={20} className="text-blue-400" />
                </div>
                Twitter
              </Button>
              <Button 
                variant="outline"
                className="border-blue-100 bg-blue-50/50 hover:bg-blue-50 text-blue-700 rounded-2xl h-auto py-5 flex-col gap-2 font-black text-[10px] uppercase tracking-wider transition-all hover:-translate-y-1 block sm:flex"
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(`Urgent blood needed! Group: ${request.bloodGroup} in ${request.city}.`)}`, '_blank')}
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
                Get Card
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareRequestDialog;
