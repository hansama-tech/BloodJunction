import axios from "axios";
import React, { useEffect, useState } from "react";
import { Activity, MapPin, Building2, User, Phone, Mail, Calendar, Share2, Info, AlertCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ShareRequestDialog from "./ShareRequestDialog";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const LiveBloodRequired = () => {
  const searchParams = useSearchParams();
  const [requestData, setRequestData] = useState<any>();
  const [loader, setLoader] = useState(false);
  const [openRequestId, setOpenRequestId] = useState<string | null>(null);

  const getRequestData = async () => {
    try {
      const requestData = await axios.get("/api/requestblood");
      const data = requestData.data.bloodRequestData.reverse();
      setRequestData(data);
      
      // Auto open from URL on initial load if data is ready
      const rid = searchParams.get("requestId");
      if (rid && data.some((r: any) => r.id === rid)) {
        setOpenRequestId(rid);
      }
    } catch (err) {
    }
  };


  useEffect(() => {
    getRequestData();
    const interval = setInterval(getRequestData, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const rid = searchParams.get("requestId");
    if (rid) {
      setOpenRequestId(rid);
    }
  }, [searchParams]);

  return (
    <main className="space-y-3 w-full">
      {requestData?.map((e: any) => (
        <Dialog 
          key={e.id} 
          open={openRequestId === e.id} 
          onOpenChange={(open) => {
            if (open) setOpenRequestId(e.id);
            else setOpenRequestId(null);
          }}
        >
          <DialogTrigger className="w-full text-left outline-none">
            <div className="group flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-2xl hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-100 transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                <span className="font-black text-xl">{e.bloodGroup}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{e.patientName}</h3>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                  <MapPin size={12} className="text-gray-400" />
                  <span className="truncate">{e.city}, {e.district}</span>
                </div>
                <div className="flex items-center gap-3 mt-2 text-[10px] font-black uppercase tracking-widest">
                  <span className="text-blue-600 underline">Qty: {e.bloodQuantity}</span>
                  <span className="text-gray-400">Date: {e.needDate}</span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                <Info size={14} />
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-w-[400px]">
            <div className="bg-blue-600 p-4 md:p-8 text-white relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold mb-3 inline-block">
                    URGENT REQUEST
                  </div>
                  <h2 className="text-3xl font-black tracking-tight">{e.patientName}</h2>
                </div>
                <div className="w-16 h-16 bg-white text-blue-600 rounded-2xl flex items-center justify-center text-3xl font-black shadow-xl">
                  {e.bloodGroup}
                </div>
              </div>
            </div>

            <div className="p-4 md:p-8 space-y-4 md:space-y-6 bg-white text-left">
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Hospital</p>
                    <p className="text-gray-900 font-bold leading-tight">{e.hospitalAddress}</p>
                    <p className="text-gray-500 text-xs mt-1">{e.city}, {e.district}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 text-left">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Quantity</p>
                    <p className="text-blue-600 font-black text-lg">{e.bloodQuantity}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Priority</p>
                    <p className="text-red-500 font-black text-lg uppercase">{e.priorityType}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 text-left">
                  <Link href={`tel:${e.mobileNo}`} className="flex items-center justify-between p-4 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <Phone size={18} className="text-blue-400" />
                      <span className="font-bold">{e.mobileNo}</span>
                    </div>
                    <span className="text-[10px] font-black uppercase opacity-60 tracking-wider">Call Now</span>
                  </Link>

                  {e.email && (
                    <div className="flex items-center gap-3 px-4 text-gray-500 text-left">
                      <Mail size={16} />
                      <span className="text-xs">{e.email}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 px-4 text-gray-500 text-left">
                    <AlertCircle size={16} />
                    <span className="text-xs font-bold text-gray-900 uppercase tracking-widest">Need Date: {e.needDate}</span>
                  </div>
                </div>
              </div>

              <ShareRequestDialog 
                request={e} 
                trigger={
                  <Button
                    className="flex items-center justify-center w-full gap-2 py-6 bg-primary hover:bg-red-700 text-white rounded-2xl font-black text-sm shadow-xl shadow-red-500/10 hover:-translate-y-1 transition-all"
                  >
                    <Share2 size={18} /> GENERATE SHARE CARD
                  </Button>
                }
              />
            </div>
          </DialogContent>
        </Dialog>
      ))}
    </main>
  );
};

export default LiveBloodRequired;
