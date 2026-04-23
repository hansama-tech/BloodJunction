"use client";
import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { Share2 } from "lucide-react";
import BloodDoner from "@/components/costom/BloodDoner";
import CustomLoader from "@/components/costom/loader";
import axios from "axios";
import { useSearchParams } from "next/navigation";

const OneBloodGroup = () => {
  const [bloodGroup, setBloodGroup] = useState<string | null>(null);
  const [loader, setLoader] = useState(false);
  const [donorData, setDonorData] = useState([]);
  const searchParams = useSearchParams();

  useEffect(() => {
    const getBloodGroup = searchParams.get("blood");
    setBloodGroup(getBloodGroup);
  }, [searchParams]);

  useEffect(() => {
    const fetchDonorData = async () => {
      if (!bloodGroup) return;

      try {
        setLoader(true);
        const response = await axios.get(
          `/api/doner/relativedonar?bloodGroup=${encodeURIComponent(
            bloodGroup
          )}`
        );
        setDonorData(response.data.data.reverse());
      } catch (err) {
        console.error(err);
      } finally {
        setLoader(false);
      }
    };
    fetchDonorData();
  }, [bloodGroup]);

  return (
    <main className="min-h-[95vh] main_Page">
      <h1 className="text-2xl p-2 text-center">
        <span className="text-red-600 ">{bloodGroup}</span> Blood
        Donors In India
      </h1>
      <div className="flex justify-end px-4">
        <Link
          href={`whatsapp://send?text=${typeof window !== "undefined" ? window.location.href : ""
            }`}
          className="flex items-center justify-center w-full md:w-fit gap-2 px-6 py-3 bg-[#25D366] text-white rounded-2xl font-black text-sm shadow-xl shadow-green-500/20 hover:-translate-y-1 transition-all"
        >
          <Share2 size={18} /> Share Results
        </Link>
      </div>
      {loader ? (
        <div className="flex items-center justify-center h-[50vh]">
          <CustomLoader size={56} text="Loading Directory..." />
        </div>
      ) : (
        <div className="mt-10">
          <BloodDoner filterData={donorData} bloodGroup={bloodGroup} />
        </div>
      )}
    </main>
  );
};

const OneBloodGroupPage = () => (
  <Suspense fallback={<div>Loading...</div>}>
    <OneBloodGroup />
  </Suspense>
);

export default OneBloodGroupPage;
