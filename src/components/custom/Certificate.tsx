"use client";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";

import React, { useRef, useImperativeHandle, forwardRef, useState } from "react";
import { flushSync } from "react-dom";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

type CertificateData = { fullName: string; bloodType: string | null; donationCount: number };

export interface CertificateRef {
  downloadCertificate: (userData: CertificateData) => Promise<void>;
}

const Certificate = forwardRef<CertificateRef>((props, ref) => {
  const uiText = usePublicText();
  const formatDate = usePublicDate();
  const certificateRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<CertificateData | null>(null);

  useImperativeHandle(ref, () => ({
    downloadCertificate: async (userData) => {
      flushSync(() => setData(userData));
      const node = certificateRef.current;
      if (!node || userData.donationCount < 1) throw new Error("No donation certificate is available");
      const dataUrl = await toPng(node, { pixelRatio: 2, skipFonts: true, backgroundColor: "#fffdf5" });
      const pdf = new jsPDF("landscape", "mm", "a4");
      pdf.addImage(dataUrl, "PNG", 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
      pdf.save("BloodJunction-Donation-Certificate.pdf");
    }
  }));

  return (
      <div className="pointer-events-none fixed right-full top-full" aria-hidden="true">

        {/* Certificate Container with precise A4 landscape aspect ratio */}
        <div 
          ref={certificateRef} 
          className="relative w-[1123px] h-[794px] bg-[#fffdf5] text-gray-900 overflow-hidden" 
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {/* Watermark Logo */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <h1 className="text-[200px] font-black rotate-[-35deg] uppercase tracking-[0.2em]">BloodJunction</h1>
          </div>

          {/* Ornate Triple Border */}
          <div className="absolute inset-4 border-[2px] border-[#c5a059]"></div>
          <div className="absolute inset-8 border-[10px] border-double border-[#8b0000]"></div>
          <div className="absolute inset-12 border-[1px] border-[#c5a059]"></div>
          
          {/* Corner Flourishes */}
          <div className="absolute top-12 left-12 w-24 h-24 border-t-4 border-l-4 border-[#c5a059] rounded-tl-xl"></div>
          <div className="absolute top-12 right-12 w-24 h-24 border-t-4 border-r-4 border-[#c5a059] rounded-tr-xl"></div>
          <div className="absolute bottom-12 left-12 w-24 h-24 border-b-4 border-l-4 border-[#c5a059] rounded-bl-xl"></div>
          <div className="absolute bottom-12 right-12 w-24 h-24 border-b-4 border-r-4 border-[#c5a059] rounded-br-xl"></div>

          {/* Main Content Area */}
          <div className="absolute inset-12 p-16 flex flex-col items-center">
            
            {/* Top Logo / Droplet */}
            <div className="mb-6 flex flex-col items-center">
               <div className="w-16 h-16 bg-red-700 rounded-full flex items-center justify-center shadow-lg border-2 border-[#c5a059]">
                  <span className="text-3xl">🩸</span>
               </div>
               <div className="mt-2 text-[#8b0000] font-bold tracking-[0.3em] text-sm uppercase">BloodJunction</div>
            </div>

            {/* Header */}
            <h1 className="text-[42px] font-bold text-[#8b0000] tracking-[0.1em] mb-1 uppercase" style={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}>
              {uiText("Certificate of Excellence")}
            </h1>
            <div className="flex items-center gap-4 mb-4 w-full justify-center">
                <div className="h-[1px] w-20 bg-[#c5a059]"></div>
                <p className="text-sm font-bold text-[#c5a059] uppercase tracking-[0.4em]">{uiText("Donor Recognition")}</p>
                <div className="h-[1px] w-20 bg-[#c5a059]"></div>
            </div>
            
            <p className="text-base text-gray-600 uppercase tracking-[0.2em] mb-2 font-bold">
              {uiText("This is to certify that")}
            </p>
            
            <h2 className="mb-2 max-w-full break-words text-center text-[48px] italic leading-tight text-gray-900" style={{ fontFamily: "Georgia, serif" }}>
              {data?.fullName || uiText("Donor Name")}
            </h2>
            
            <p className="text-base text-gray-700 max-w-[800px] leading-relaxed mb-6 italic font-medium px-10">
              {uiText("Has demonstrated exceptional humanitarian spirit through the selfless gift of life. Your voluntary blood donation has provided hope and renewed health to those in need within our community.")}
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-12 w-full max-w-3xl mb-8 py-3 border-y border-[#c5a059]/30">
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold text-red-700 mb-0.5">{data?.donationCount || 0}</span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest" style={{ fontFamily: "'Montserrat', sans-serif" }}>{uiText("Collections Recorded")}</span>
              </div>
              <div className="flex flex-col items-center border-x border-[#c5a059]/30">
                <span className="text-3xl font-bold text-red-700 mb-0.5">{data?.bloodType || "N/A"}</span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest" style={{ fontFamily: "'Montserrat', sans-serif" }}>{uiText("Blood Group")}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold text-red-700 mb-0.5">
                   {(data?.donationCount ?? 0) >= 10 ? uiText("Gold") : (data?.donationCount ?? 0) >= 5 ? uiText("Silver") : uiText("Bronze")}
                </span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest" style={{ fontFamily: "'Montserrat', sans-serif" }}>{uiText("Donor Rank")}</span>
              </div>
            </div>

            {/* Footer Section - Absolute Positioned to avoid layout shifts */}
            <div className="absolute bottom-16 left-24 right-24 flex justify-between items-end">
              {/* Signature 1 */}
              <div className="text-center w-48 flex flex-col items-center">
                <div className="text-xl font-bold text-gray-800 italic" style={{ fontFamily: "'Great Vibes', cursive" }}>{uiText("BloodJunction Team")}</div>
                <div className="w-full h-[1px] bg-[#c5a059] my-1"></div>
                <p className="text-[8px] text-gray-500 font-bold tracking-widest uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>{uiText("Authorized Authority")}</p>
              </div>

              {/* Premium Dynamic Seal */}
              {(() => {
                const count = data?.donationCount || 0;
                let rank = { label: uiText("BRONZE"), colors: "from-[#cd7f32] via-[#e2a76f] to-[#8b4513]", icon: "🥉", border: "border-[#8b4513]" };
                if (count >= 10) rank = { label: uiText("GOLD"), colors: "from-[#d4af37] via-[#f9f295] to-[#b8860b]", icon: "🥇", border: "border-[#b8860b]" };
                else if (count >= 5) rank = { label: uiText("SILVER"), colors: "from-[#bdc3c7] via-[#f5f7fa] to-[#7f8c8d]", icon: "🥈", border: "border-[#7f8c8d]" };
                
                return (
                  <div className="relative w-28 h-28 flex items-center justify-center -translate-y-2">
                    {/* Outer Glow */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${rank.colors} rounded-full shadow-2xl opacity-90`}></div>
                    {/* Inner Texture */}
                    <div className={`absolute inset-1.5 border-2 ${rank.border} border-dashed rounded-full opacity-50`}></div>
                    <div className="absolute inset-1 border border-white/40 rounded-full"></div>
                    
                    {/* Content */}
                    <div className="relative flex flex-col items-center">
                        <span className="text-2xl mb-0.5 filter drop-shadow-md">{rank.icon}</span>
                        <span className="text-[8px] font-black text-gray-900 uppercase tracking-[0.2em] text-center leading-tight">
                          {rank.label}<br/><span className="text-[6px] opacity-70">{uiText("DONOR")}</span>
                        </span>
                    </div>
                  </div>
                );
              })()}

              {/* Date */}
              <div className="text-center w-48 flex flex-col items-center">
                <p className="text-lg font-bold text-gray-800 mb-0.5" style={{ fontFamily: "'Montserrat', sans-serif" }}>{formatDate(new Date())}</p>
                <div className="w-full h-[1px] bg-[#c5a059] my-1"></div>
                <p className="text-[8px] text-gray-500 font-bold tracking-widest uppercase" style={{ fontFamily: "'Montserrat', sans-serif" }}>{uiText("Date of Issue")}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
  );
});

Certificate.displayName = "Certificate";

export default Certificate;
