"use client";
import ApproveBlog from "@/components/custom/ApproveBlog";
import ApproveBloodBank from "@/components/custom/ApproveBloodBank";
import ApproveEvent from "@/components/custom/ApproveEvent";
import ApproveNews from "@/components/custom/ApproveNews";
import AdminSettings from "@/components/custom/AdminSettings";
import Dashboard from "@/components/custom/Dashboard";
import ManageBloodDonar from "@/components/custom/ManageBloodDonar";
import ManageBloodRequest from "@/components/custom/ManageBloodRequest";
import ManageContact from "@/components/custom/ManageContact";
import { useStats } from "@/lib/useStats";
import React from "react";

function PendingBadge({ count }: { count?: number }) {
  if (!count || count <= 0) return null;
  return (
    <span className="ml-2 inline-flex min-w-[1.5rem] items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
      {count}
    </span>
  );
}

const AdminPage = () => {
  const { data: stats } = useStats();

  const sections = [
    {
      title: "Upcoming Events",
      pending: stats?.totalPendingEvent,
      component: <ApproveEvent />,
    },
    {
      title: "Latest Blogs",
      pending: stats?.totalPendingBlogs,
      component: <ApproveBlog />,
    },
    {
      title: "Latest News",
      pending: stats?.totalPendingNews,
      component: <ApproveNews />,
    },
    {
      title: "Blood Bank Partners",
      pending: stats?.totalPendingBloodBank,
      component: <ApproveBloodBank />,
    },
    { title: "Registered Donors", component: <ManageBloodDonar /> },
    {
      title: "Urgent Requests",
      pending: stats?.totalBloodRequest,
      component: <ManageBloodRequest />,
    },
    { title: "Support Messages", component: <ManageContact /> },
    { title: "Global Settings", component: <AdminSettings /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 py-10 px-4 sm:px-6 lg:px-12">
      <main className="max-w-[1600px] mx-auto space-y-12">
        <Dashboard />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {sections.map((section, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[2.5rem] soft-shadow border border-gray-100 overflow-hidden flex flex-col hover-lift"
            >
              <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gradient-to-r from-white to-gray-50/50">
                <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center">
                  {section.title}
                  {"pending" in section && <PendingBadge count={section.pending} />}
                </h2>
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
    </div>
  );
};

export default AdminPage;
