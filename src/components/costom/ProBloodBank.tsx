import Link from "next/link";
import React, { useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Image from "next/image";

const ProBloodBank = (props: any) => {
  const [bloodBankData, setBloodBanksData] = useState(props.bloodBanks);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Your Registered Blood Banks</h2>
      </div>

      {bloodBankData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v1H9V7zm5 0h1v1h-1V7zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Blood Banks Found</h3>
          <p className="text-gray-500">You haven&apos;t registered any blood bank locations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {bloodBankData?.map((e: any, idx: number) => (
            <div
              key={e.id}
              className="bg-white rounded-2xl border border-gray-100 soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative"
            >
              <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image
                  className="object-cover"
                  src={whyBlood}
                  alt="Blood Bank"
                  fill
                />
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {idx + 1}. {e.organization}
                </h3>

                <div className="flex items-center gap-2 text-sm mb-2">
                  <span className="font-semibold text-gray-800">Status:</span>
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${e.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {e.status || 'Pending'}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="text-primary mt-0.5">📍</span>
                  <p className="leading-tight">
                    <span className="font-medium text-gray-800">{e.address}</span><br />
                    {e.city}, {e.district}<br />
                    {e.state} - {e.pincode}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                  <span className="text-primary">☎️</span>
                  <span>{e.mobileNo}</span>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 gap-1.5 text-xs text-gray-600">
                  {e.email && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">✉️</span> {e.email}
                    </div>
                  )}
                  {e.website && (
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-gray-400">🌐</span>
                      <Link href={e.website} target="_blank" className="text-primary hover:text-red-700 hover:underline">
                        {e.website}
                      </Link>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-1 bg-gray-50 p-2 rounded-lg border border-gray-100">
                    <span className="text-primary">⌛️</span>
                    <span className="font-medium text-gray-800">Service Hours:</span> {e.serviceTime || '24/7'}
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

export default ProBloodBank;

// {
//   bloodBankData.length==0?<div className="h-full flex  justify-center">
//   <div className=" text-red-700 h-full items-center text-xl">You Have Not Any BloodBank</div>
// </div>:<>
// </>
// }
