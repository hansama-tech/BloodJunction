import React from "react";
import { MapPin, Phone, Calendar, Droplets, Activity } from "lucide-react";
import { format } from "date-fns";

interface RequestImageCardProps {
  data: {
    patientName: string;
    bloodGroup: string;
    hospitalAddress: string;
    city: string;
    district: string;
    mobileNo: string;
    needDate: string;
    bloodQuantity: string;
    priorityType: string;
  };
}

const RequestImageCard = React.forwardRef<HTMLDivElement, RequestImageCardProps>(({ data }, ref) => {
  return (
    <div 
      ref={ref}
      className="w-[600px] h-[400px] bg-white relative overflow-hidden flex flex-col font-sans border border-gray-100"
      style={{ boxShadow: '0 0 20px rgba(0,0,0,0.05)' }}
    >
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-rose-50 rounded-full -ml-24 -mb-24 blur-3xl opacity-50"></div>

      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-rose-500 p-6 flex justify-between items-center text-white relative z-10">
        <div>
          <h1 className="text-3xl font-black tracking-tighter uppercase italic">Urgent Blood Need</h1>
          <p className="text-xs font-bold tracking-[0.2em] opacity-80 uppercase">BloodJunction • Saving Lives Together</p>
        </div>
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-3 border border-white/30 flex flex-col items-center min-w-[80px]">
          <span className="text-xs font-bold uppercase tracking-widest leading-none mb-1 opacity-90">Type</span>
          <span className="text-4xl font-black leading-none">{data.bloodGroup}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 md:p-8 flex-1 grid grid-cols-1 gap-4 md:gap-6 relative z-10">
        <div>
          <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-1">Patient Name</h2>
          <p className="text-2xl font-bold text-gray-900 leading-tight">{data.patientName}</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-red-50 p-2 rounded-xl text-primary mt-1">
              <MapPin size={24} />
            </div>
            <div>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Location</h3>
              <p className="text-sm font-bold text-gray-800 leading-snug truncate max-w-[180px]">{data.hospitalAddress}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase">{data.city}, {data.district}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-blue-50 p-2 rounded-xl text-blue-600 mt-1">
              <Calendar size={24} />
            </div>
            <div>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Required By</h3>
              <p className="text-sm font-bold text-gray-800">{data.needDate}</p>
              <p className="text-[10px] font-bold text-blue-600 uppercase mt-0.5">{data.bloodQuantity} Units • {data.priorityType}</p>
            </div>
          </div>
        </div>

        <div className="mt-2 p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Contact Now</p>
              <p className="text-xl font-black text-gray-900">{data.mobileNo}</p>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-black text-gray-300 uppercase tracking-[0.2em] mb-1">Impact Stats</span>
            <div className="flex gap-1.5">
              {[1,2,3,4,5].map(i => <div key={i} className={`w-3 h-1 rounded-full ${i <= 3 ? 'bg-red-400' : 'bg-gray-200'}`}></div>)}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="h-1 bg-red-100 w-full opacity-30"></div>
      <div className="px-4 md:px-8 py-3 bg-gray-50 flex justify-between items-center relative z-10 overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-red-600 to-rose-400"></div>
         <p className="text-[10px] font-bold text-gray-400 tracking-tight flex items-center gap-2">
           Scan to help or visit <span className="text-primary">www.bloodjunction.com</span>
         </p>
         <div className="flex items-center gap-1.5">
           <Activity size={12} className="text-primary" />
           <span className="text-[10px] font-black text-gray-900 tracking-tighter underline decoration-red-200">#BloodJunction</span>
         </div>
      </div>
    </div>
  );
});

RequestImageCard.displayName = "RequestImageCard";

export default RequestImageCard; 
