"use client";
import ApproveBlog from "@/components/costom/ApproveBlog";
import ApproveBloodBank from "@/components/costom/ApproveBloodBank";
import ApproveEvent from "@/components/costom/ApproveEvent";
import ApproveNews from "@/components/costom/ApproveNews";
import Dashboard from "@/components/costom/Dashboard";
import ManageBloodDonar from "@/components/costom/ManageBloodDonar";
import ManageBloodRequest from "@/components/costom/ManageBloodRequest";
import ManageContact from "@/components/costom/ManageContact";
import ManageDonation from "@/components/costom/ManageDonation";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Loader } from "lucide-react";

const AdminPage = () => {
  const [loder, setLoder] = useState(true);
  const router = useRouter();
  const [tokanId, setTokanId] = useState<any>("");

  useEffect(() => {
    const tokanid = Cookies.get("userID");
    setTokanId(tokanid);
    if (tokanid !== "65dc959fc6819657a8777387") {
      router.push("/");
    }
    setLoder(false);
  }, []);

  return (
    <>
      {loder ? (
        <div className="min-h-[95vh] flex justify-center items-center w-full p-3 md:p-10">
          <Loader className="animate-spin" />
        </div>
      ) : (
        <main className="min-h-[95vh] p-3 md:p-10">
          <div>
            <Dashboard />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2  mt-5">
            {/* <div> */}
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Event</h1>
              <ApproveEvent />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Blogs</h1>
              <ApproveBlog />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">News</h1>
              <ApproveNews />
            </div>
            {/* </div> */}
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Blood Bank</h1>
              <ApproveBloodBank />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Blood Donar</h1>
              <ManageBloodDonar />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Blood Request</h1>
              <ManageBloodRequest />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Donation</h1>
              <ManageDonation />
            </div>
            <div className="border box_shadow p-2 rounded-md h-fit">
              <h1 className="text-lg font-bold">Contact</h1>
              <ManageContact />
            </div>
          </div>
        </main>
      )}
    </>
  );
};

export default AdminPage;
