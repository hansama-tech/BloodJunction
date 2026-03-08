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

  useEffect(() => {
    const tokanid = Cookies.get("userID");
    if (tokanid !== "65dc959fc6819657a8777387") {
      router.push("/");
    }
    setLoder(false);
  }, []);

  const sections = [
    { title: "Upcoming Events", component: <ApproveEvent /> },
    { title: "Latest Blogs", component: <ApproveBlog /> },
    { title: "Latest News", component: <ApproveNews /> },
    { title: "Blood Bank Partners", component: <ApproveBloodBank /> },
    { title: "Registered Donors", component: <ManageBloodDonar /> },
    { title: "Urgent Requests", component: <ManageBloodRequest /> },
    { title: "Recent Donations", component: <ManageDonation /> },
    { title: "Support Messages", component: <ManageContact /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 py-10 px-4 sm:px-6 lg:px-12">
      {loder ? (
        <div className="h-[80vh] flex flex-col justify-center items-center w-full gap-4">
          <Loader className="animate-spin text-primary h-12 w-12" />
          <p className="text-gray-400 font-bold animate-pulse uppercase tracking-[0.3em] text-xs">Initializing Admin Session</p>
        </div>
      ) : (
        <main className="max-w-[1600px] mx-auto space-y-12">
          <Dashboard />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {sections.map((section, idx) => (
              <div key={idx} className="bg-white rounded-[2.5rem] soft-shadow border border-gray-100 overflow-hidden flex flex-col hover-lift">
                <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-white to-gray-50/50">
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">{section.title}</h2>
                  <div className="w-8 h-8 rounded-xl bg-red-50 text-primary flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                  </div>
                </div>
                <div className="p-6 flex-1 overflow-auto max-h-[500px] custom-scrollbar">
                  {section.component}
                </div>
              </div>
            ))}
          </div>
        </main>
      )}
    </div>
  );
};

export default AdminPage;
