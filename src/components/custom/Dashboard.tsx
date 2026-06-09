import React from "react";
import { Users, Building2, HeartPulse, Activity, CalendarHeart, BookOpen, Newspaper, ShieldCheck } from "lucide-react";
import { useStats } from "@/lib/useStats";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard = () => {
  const { data: count } = useStats();

  const stats = [
    { label: "Total Users", value: count?.totalUser, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Blood Donors", value: count?.totalBloodDonors, icon: HeartPulse, color: "text-red-600", bg: "bg-red-50" },
    { label: "Blood Requests", value: count?.totalBloodRequest, icon: Activity, color: "text-rose-600", bg: "bg-rose-50" },
    { label: "Admin Access", value: "Verified", icon: ShieldCheck, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500 font-medium">Platform overview and real-time statistics</p>
        </div>
        <div className="bg-white px-6 py-2 rounded-2xl soft-shadow border border-gray-100 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">Live System Status</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100 hover-lift group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Analysis</span>
            </div>
            <div className="text-3xl font-black text-gray-900 mb-1">
              {typeof stat.value === 'number' ? (stat.value < 10 ? `0${stat.value}` : stat.value) : stat.value}
            </div>
            <div className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Blood Bank Detailed Stats */}
        <div className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100 flex flex-col items-center text-center">
          <div className="p-3 rounded-2xl bg-gray-50 text-gray-600 mb-4">
            <Building2 size={24} />
          </div>
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Blood Banks</h3>
          <div className="flex gap-2 flex-wrap justify-center">
            <div className="px-3 py-1 bg-gray-50 rounded-lg font-bold text-gray-700 border border-gray-100" title="Total">{count?.totalBloodBank || 0}</div>
            <div className="px-3 py-1 bg-green-50 rounded-lg font-bold text-green-600 border border-green-100" title="Approved">{count?.totalApproveBloodBank || 0}</div>
            <div className="px-3 py-1 bg-yellow-50 rounded-lg font-bold text-yellow-600 border border-yellow-100" title="Pending">{count?.totalPendingBloodBank || 0}</div>
            <div className="px-3 py-1 bg-red-50 rounded-lg font-bold text-red-600 border border-red-100" title="Rejected">{count?.totalRejectedBloodBank || 0}</div>
          </div>
        </div>

        {/* Events Detailed Stats */}
        <div className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100 flex flex-col items-center text-center">
          <div className="p-3 rounded-2xl bg-gray-50 text-gray-600 mb-4">
            <CalendarHeart size={24} />
          </div>
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Events</h3>
          <div className="flex gap-2 flex-wrap justify-center">
            <div className="px-3 py-1 bg-gray-50 rounded-lg font-bold text-gray-700 border border-gray-100" title="Total">{count?.totalEvent || 0}</div>
            <div className="px-3 py-1 bg-green-50 rounded-lg font-bold text-green-600 border border-green-100" title="Approved">{count?.totalApproveEvent || 0}</div>
            <div className="px-3 py-1 bg-yellow-50 rounded-lg font-bold text-yellow-600 border border-yellow-100" title="Pending">{count?.totalPendingEvent || 0}</div>
            <div className="px-3 py-1 bg-red-50 rounded-lg font-bold text-red-600 border border-red-100" title="Rejected">{count?.totalRejectedEvent || 0}</div>
          </div>
        </div>

        {/* Blogs Detailed Stats */}
        <div className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100 flex flex-col items-center text-center">
          <div className="p-3 rounded-2xl bg-gray-50 text-gray-600 mb-4">
            <BookOpen size={24} />
          </div>
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Blogs</h3>
          <div className="flex gap-2 flex-wrap justify-center">
            <div className="px-3 py-1 bg-gray-50 rounded-lg font-bold text-gray-700 border border-gray-100" title="Total">{count?.totalBlogs || 0}</div>
            <div className="px-3 py-1 bg-green-50 rounded-lg font-bold text-green-600 border border-green-100" title="Approved">{count?.totalApproveBlogs || 0}</div>
            <div className="px-3 py-1 bg-yellow-50 rounded-lg font-bold text-yellow-600 border border-yellow-100" title="Pending">{count?.totalPendingBlogs || 0}</div>
            <div className="px-3 py-1 bg-red-50 rounded-lg font-bold text-red-600 border border-red-100" title="Rejected">{count?.totalRejectedBlogs || 0}</div>
          </div>
        </div>

        {/* News Detailed Stats */}
        <div className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100 flex flex-col items-center text-center">
          <div className="p-3 rounded-2xl bg-gray-50 text-gray-600 mb-4">
            <Newspaper size={24} />
          </div>
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">News</h3>
          <div className="flex gap-2 flex-wrap justify-center">
            <div className="px-3 py-1 bg-gray-50 rounded-lg font-bold text-gray-700 border border-gray-100" title="Total">{count?.totalNews || 0}</div>
            <div className="px-3 py-1 bg-green-50 rounded-lg font-bold text-green-600 border border-green-100" title="Approved">{count?.totalApproveNews || 0}</div>
            <div className="px-3 py-1 bg-yellow-50 rounded-lg font-bold text-yellow-600 border border-yellow-100" title="Pending">{count?.totalPendingNews || 0}</div>
            <div className="px-3 py-1 bg-red-50 rounded-lg font-bold text-red-600 border border-red-100" title="Rejected">{count?.totalRejectedNews || 0}</div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="bg-white p-6 rounded-[2rem] soft-shadow border border-gray-100">
        <h3 className="text-lg font-black text-gray-900 mb-6">Platform Activity Analysis</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { name: 'Donors', value: count?.totalBloodDonors || 0, color: '#ef4444' },
              { name: 'Requests', value: count?.totalBloodRequest || 0, color: '#f43f5e' },
              { name: 'Banks', value: count?.totalApproveBloodBank || 0, color: '#3b82f6' },
              { name: 'Events', value: count?.totalApproveEvent || 0, color: '#10b981' },
            ]}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} />
              <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {
                  [
                    { name: 'Donors', value: count?.totalBloodDonors || 0, color: '#ef4444' },
                    { name: 'Requests', value: count?.totalBloodRequest || 0, color: '#f43f5e' },
                    { name: 'Banks', value: count?.totalApproveBloodBank || 0, color: '#3b82f6' },
                    { name: 'Events', value: count?.totalApproveEvent || 0, color: '#10b981' },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))
                }
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
