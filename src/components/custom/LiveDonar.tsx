import axios from "axios";
import React, { useEffect, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Phone, Mail, Calendar, MapPin, Share2, Clock, User, Info } from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const LiveDonar = () => {
  const [donarData, setDonarData] = useState<any>();

  const getRequestData = async () => {
    try {
      const requestData = await axios.get("/api/doner/livedonar");
      setDonarData(requestData.data.data.reverse());
    } catch (err) {
    }
  };
  useEffect(() => {
    getRequestData();
    const interval = setInterval(getRequestData, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="space-y-3 w-full">
      {donarData?.map((e: any) => (
        <Dialog key={e.id}>
          <DialogTrigger className="w-full text-left outline-none">
            <div className="group flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-2xl hover:shadow-lg hover:shadow-red-500/5 hover:border-red-100 transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center text-white shrink-0 shadow-lg shadow-red-500/20 group-hover:scale-110 transition-transform">
                <span className="font-black text-xl">{e.bloodGroup}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{e.fullName}</h3>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                  <MapPin size={12} className="text-gray-400" />
                  <span className="truncate">{e.city}, {e.district}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary mt-1.5 uppercase tracking-wider">
                  <Clock size={10} />
                  {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-red-50 group-hover:text-primary transition-colors">
                <Info size={14} />
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-w-[400px]">
            <div className="bg-primary p-4 md:p-8 text-white relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold mb-3 inline-block">
                    LIVE DONOR
                  </div>
                  <h2 className="text-3xl font-black tracking-tight">{e.fullName}</h2>
                </div>
                <div className="w-16 h-16 bg-white text-primary rounded-2xl flex items-center justify-center text-3xl font-black shadow-xl">
                  {e.bloodGroup}
                </div>
              </div>
            </div>
            <div className="p-4 md:p-8 space-y-4 md:space-y-6 bg-white text-left">
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-primary">
                    <MapPin size={16} />
                  </div>
                  <p>Pin-{e.pincode}, {e.city}, {e.district}, {e.state}</p>
                </div>
                <Link href={`tel:${e.mobileNo}`} className="flex items-center gap-3 text-gray-900 font-bold hover:text-primary transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-primary">
                    <Phone size={16} />
                  </div>
                  {e.mobileNo}
                </Link>
                {e.email && (
                  <Link href={`mailto:${e.email}`} className="flex items-center gap-3 text-gray-900 font-bold hover:text-primary transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-primary">
                      <Mail size={16} />
                    </div>
                    {e.email}
                  </Link>
                )}
                <div className="flex items-center gap-3 text-gray-500">
                  <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                    <Calendar size={16} />
                  </div>
                  Joined {format(new Date(e.createdAt), "dd-MM-yyyy")}
                </div>
                <Link
                  target="_blank"
                  href={`whatsapp://send?text=Helpful Donor Contact: ${typeof window !== 'undefined' ? window.location.origin : 'https://bloodjunction.com'}/find-blood/${e.id}`}
                  className="flex items-center justify-center w-full gap-2 py-4 bg-[#25D366] text-white rounded-2xl font-black text-sm shadow-xl shadow-green-500/20 hover:-translate-y-1 transition-all"
                >
                  <Share2 size={18} /> SHARE ON WHATSAPP
                </Link>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      ))}
    </main>
  );
};

export default LiveDonar;
