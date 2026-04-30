import React, { useEffect, useState } from "react";
import axios from "axios";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MapPin, Building2, Phone, Mail, AlertCircle, Share2 } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import ShareRequestDialog from "./ShareRequestDialog";
import CustomLoader from "./loader";

interface GlobalRequestDialogProps {
  requestId: string | null;
  onClose: () => void;
}

const GlobalRequestDialog: React.FC<GlobalRequestDialogProps> = ({ requestId, onClose }) => {
  const [requestData, setRequestData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRequest = async () => {
      if (!requestId) {
        setRequestData(null);
        return;
      }
      setLoading(true);
      try {
        const res = await axios.get("/api/requestblood");
        const allRequests = res.data.bloodRequestData || [];
        const match = allRequests.find((r: any) => r.id === requestId);
        setRequestData(match || null);
      } catch (err) {
        console.error("Failed to fetch global request details", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [requestId]);

  const isOpen = !!requestId;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden max-w-[400px]">
        {loading ? (
          <div className="p-12 flex justify-center items-center bg-white">
            <CustomLoader size={40} text="Loading request details..." />
          </div>
        ) : !requestData ? (
          <div className="p-8 text-center bg-white">
            <p className="text-gray-500 font-bold">Request details not found or already fulfilled.</p>
            <Button className="mt-4 rounded-xl" onClick={onClose}>Close</Button>
          </div>
        ) : (
          <>
            <div className="bg-blue-600 p-4 md:p-8 text-white relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold mb-3 inline-block">
                    URGENT REQUEST
                  </div>
                  <h2 className="text-3xl font-black tracking-tight">{requestData.patientName}</h2>
                </div>
                <div className="w-16 h-16 bg-white text-blue-600 rounded-2xl flex items-center justify-center text-3xl font-black shadow-xl">
                  {requestData.bloodGroup}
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
                    <p className="text-gray-900 font-bold leading-tight">{requestData.hospitalAddress}</p>
                    <p className="text-gray-500 text-xs mt-1">{requestData.city}, {requestData.district}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 text-left">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Quantity</p>
                    <p className="text-blue-600 font-black text-lg">{requestData.bloodQuantity}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Priority</p>
                    <p className="text-red-500 font-black text-lg uppercase">{requestData.priorityType}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-2 text-left">
                  <Link href={`tel:${requestData.mobileNo}`} className="flex items-center justify-between p-4 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <Phone size={18} className="text-blue-400" />
                      <span className="font-bold">{requestData.mobileNo}</span>
                    </div>
                    <span className="text-[10px] font-black uppercase opacity-60 tracking-wider">Call Now</span>
                  </Link>

                  {requestData.email && (
                    <div className="flex items-center gap-3 px-4 text-gray-500 text-left">
                      <Mail size={16} />
                      <span className="text-xs">{requestData.email}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 px-4 text-gray-500 text-left">
                    <AlertCircle size={16} />
                    <span className="text-xs font-bold text-gray-900 uppercase tracking-widest">Need Date: {requestData.needDate}</span>
                  </div>
                </div>
              </div>

              <ShareRequestDialog 
                request={requestData} 
                trigger={
                  <Button
                    className="flex items-center justify-center w-full gap-2 py-6 bg-primary hover:bg-red-700 text-white rounded-2xl font-black text-sm shadow-xl shadow-red-500/10 hover:-translate-y-1 transition-all"
                  >
                    <Share2 size={18} /> GENERATE SHARE CARD
                  </Button>
                }
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default GlobalRequestDialog;
