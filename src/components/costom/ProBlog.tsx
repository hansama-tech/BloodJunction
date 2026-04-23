import Link from "next/link";
import React, { useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Image from "next/image";
import { format } from "date-fns";

const ProBlog = (props: any) => {
  const [blogData, setBlogData] = useState(props.blogs);
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Your Blogs</h2>
      </div>

      {blogData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Blogs Found</h3>
          <p className="text-gray-500">You haven&apos;t written or saved any blogs yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {blogData?.map((e: any, idx: number) => (
            <div key={e.id} className="bg-white rounded-2xl border border-gray-100 soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative">
              <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image className="object-cover" src={whyBlood} alt="" fill />
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {idx + 1}. {e.title}
                  </h3>

                  <div className="flex items-center gap-2 text-sm mb-3">
                    <span className="font-semibold text-gray-800">Status:</span>
                    <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${e.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {e.status || 'Pending'}
                    </span>
                  </div>

                  {e.description && (
                    <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                      {e.description}
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-3 border-t border-gray-100 grid grid-cols-1 gap-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800">By:</span> {e.author}
                  </div>
                  {e.email && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">✉️</span> {e.email}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-500 mt-1">
                    <span className="text-gray-400">⏱️</span> Published on {format(new Date(e.createdAt), "dd-MMM-yyyy")}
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

export default ProBlog;
