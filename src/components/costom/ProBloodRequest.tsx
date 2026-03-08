import Image from "next/image";
import React, { useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import { format } from "date-fns";

const ProBloodRequest = (props: any) => {
  const [bloodRequestData, setBloodRequesttData] = useState(props.requests);
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Your Blood Requests</h2>
      </div>

      {bloodRequestData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Requests Found</h3>
          <p className="text-gray-500">You haven&apos;t requested any blood yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {bloodRequestData?.map((e: any, idx: number) => (
            <div key={e.id} className="bg-white rounded-2xl border border-gray-100 soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative">
              <div className="bg-primary text-white font-black text-lg px-4 py-2 absolute right-0 top-0 rounded-bl-2xl z-10 shadow-sm">
                A+
              </div>

              <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image className="object-cover" src={whyBlood} alt="" fill />
              </div>

              <div className="p-6 flex flex-col gap-3 flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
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

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-primary">☎️</span>
                  <span>{e.mobileNo}</span>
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

                {e.message && (
                  <div className="mt-2 bg-gray-50 p-3 rounded-lg text-sm text-gray-700 italic border border-gray-100">
                    &quot;{e.message}&quot;
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProBloodRequest;
