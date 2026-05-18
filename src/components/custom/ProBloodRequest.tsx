import Image from "next/image";
import React, { useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import { format } from "date-fns";
import axios from "axios";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { CheckCircle2, Clock, Share2 } from "lucide-react";
import { toast } from "../ui/use-toast";
import ShareRequestDialog from "./ShareRequestDialog";

const ProBloodRequest = (props: any) => {
  const [bloodRequestData, setBloodRequesttData] = useState(props.requests);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const headers = bearerAuthHeaders();
      if (!headers) throw new Error("Not signed in");
      const response = await axios.patch(`/api/bloodrequest/${id}`, { status: newStatus }, { headers });
      if (response.data.success) {
        setBloodRequesttData((prev: any) =>
          prev.map((req: any) =>
            req.id === id ? { ...req, status: newStatus } : req
          )
        );
        toast({
          title: newStatus === "APPROVED" ? "Request Fulfilled" : "Status Updated",
          description: "This request will no longer be visible in public searches.",
        });
      }
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not update the request status.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Your Blood Requests</h2>
      </div>

      {bloodRequestData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Requests Found</h3>
          <p className="text-gray-500">You haven&apos;t requested any blood yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {bloodRequestData?.map((e: any, idx: number) => (
            <div key={e.id} className={`bg-white rounded-2xl border ${e.status === 'APPROVED' ? 'border-green-100 bg-green-50/10' : 'border-gray-100'} soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative transition-all`}>
              {/* Status Badge */}
              <div className={`absolute left-0 top-0 px-4 py-1.5 rounded-br-2xl z-10 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${e.status === 'APPROVED' ? 'bg-green-500 text-white' : 'bg-amber-500 text-white'}`}>
                {e.status === 'APPROVED' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                {e.status === 'APPROVED' ? 'Fulfilled' : 'Pending'}
              </div>

              <div className="bg-primary text-white font-black text-lg px-4 py-2 absolute right-0 top-0 rounded-bl-2xl z-10 shadow-sm">
                {e.bloodGroup}
              </div>

              <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image className={`object-cover ${e.status === 'APPROVED' ? 'grayscale opacity-50' : ''}`} src={whyBlood} alt="" fill />
              </div>

              <div className="p-6 flex flex-col gap-3 flex-1">
                <h3 className={`text-xl font-bold mb-1 ${e.status === 'APPROVED' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                  {idx + 1}. {e.patientName}
                </h3>

                <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-600">
                  <div className="col-span-2"><span className="font-semibold text-gray-800">Doctor:</span> {e.DoctorName}</div>
                  <div className="col-span-2"><span className="font-semibold text-gray-800">Quantity:</span> {e.bloodQuantity}</div>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-600 mt-2">
                  <span className="text-primary mt-0.5">📍</span>
                  <p className="leading-tight">
                    <span className="font-medium text-gray-800">{e.hospitalAddress}</span><br />
                    {e.city}, {e.district}<br />
                    {e.pincode}
                  </p>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  {e.status !== 'APPROVED' && (
                    <button
                      onClick={() => handleStatusUpdate(e.id, 'APPROVED')}
                      className="flex-1 py-3 bg-white border-2 border-green-500 text-green-600 rounded-xl font-bold text-sm hover:bg-green-500 hover:text-white transition-all flex items-center justify-center gap-2 group"
                    >
                      <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
                      Mark as Fulfilled
                    </button>
                  )}
                  <ShareRequestDialog request={e} />
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Request Date:</span>
                    <span className="font-medium text-gray-900">{format(new Date(e.createdAt), "dd-MM-yyyy")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Need Date:</span>
                    <span className="font-medium text-primary">{e.needDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Priority:</span>
                    <span className={`font-semibold ${e.priorityType === 'High' ? 'text-red-600' : 'text-orange-500'}`}>{e.priorityType}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProBloodRequest;
