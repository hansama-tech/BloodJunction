"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User, Droplets, Heart, Building2, CalendarHeart, Newspaper, BookOpen, Activity, ChevronRight, Send } from "lucide-react";
import ProfileInfo from "@/components/custom/ProfileInfo";
import ProBloodBank from "@/components/custom/ProBloodBank";
import ProBloodDonar from "@/components/custom/ProBloodDonar";
import ProBloodRequest from "@/components/custom/ProBloodRequest";
import ProEvent from "@/components/custom/ProEvent";
import ProBlog from "@/components/custom/ProBlog";
import ProNews from "@/components/custom/ProNews";
import Certificate, { CertificateRef } from "@/components/custom/Certificate";
import { Download } from "lucide-react";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import CustomLoader from "@/components/custom/loader";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeftSquare } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Cookies from 'js-cookie';
import { bearerAuthHeaders } from "@/lib/client-auth";

const ProfilePage = () => {
  const [slide, setSlide] = useState("profile-info");
  const [userId, setUserId] = useState<any>("");
  const [userData, setUserData] = useState<any>();
  const [loader, setLoader] = useState(false);
  const router = useRouter();
  const certificateRef = useRef<CertificateRef>(null);

  const menuItems = [
    { id: "profile-info", label: "Profile Information", icon: User },
    { id: "blood-donation", label: "Your Blood Donation", icon: Droplets },
    { id: "blood-request", label: "Your Blood Request", icon: Heart },
    { id: "blood-bank", label: "Your Blood Bank", icon: Building2 },
    { id: "event", label: "Your Event", icon: CalendarHeart },
    { id: "news", label: "Your News", icon: Newspaper },
    { id: "blogs", label: "Your Blogs", icon: BookOpen },
  ];

  const logOut = async () => {
    Cookies.remove('userID');
    setUserId('');
    window.location.replace("/");
  };

  const getUserData = async () => {
    setLoader(true);
    try {
      const headers = bearerAuthHeaders();
      if (!headers) {
        router.push("/login");
        return;
      }
      const data = await axios.get(`/api/user/register?id=${userId}`, { headers });
      setUserData(data.data.userData);
    } catch (err) {
    } finally {
      setLoader(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '';
    const nameParts = name.split(' ');
    const initials = nameParts.map(part => part.charAt(0).toUpperCase()).join('');
    return initials;
  };

  function Slides(userData: any) {
    switch (slide) {
      case "profile-info":
        return <ProfileInfo {...userData} />;
      case "blood-bank":
        return <ProBloodBank {...userData} />;
      case "blood-donation":
        return <ProBloodDonar {...userData} />;
      case "blood-request":
        return <ProBloodRequest {...userData} />;
      case "event":
        return <ProEvent {...userData} />;
      case "blogs":
        return <ProBlog {...userData} />;
      case "news":
        return <ProNews {...userData} />;
      default:
        return <ProfileInfo />;
    }
  }

  useEffect(() => {
    const tokanid = Cookies.get('userID');
    setUserId(tokanid);
    if (!tokanid) {
      router.push('/login');
    }
  }, []);

  useEffect(() => {
    if (userId) {
      getUserData();
    }
  }, [userId]);

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <Certificate ref={certificateRef} />
      <div className="max-w-[1400px] mx-auto">

        {/* Mobile Sidebar Trigger */}
        <div className="w-fit mb-6 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="bg-white hover:bg-red-50 text-gray-700 border-gray-200 shadow-sm rounded-xl">
                <ChevronLeftSquare className="mr-2 h-5 w-5" /> Account Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="glass-panel w-[85vw] sm:w-[350px]">
              <SheetHeader className="text-left pb-6 border-b border-gray-100">
                <SheetTitle className="text-2xl font-bold text-gray-900 mt-4">My Dashboard</SheetTitle>
              </SheetHeader>

              <div className="mt-8 flex flex-col gap-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSlide(item.id)}
                    className={`text-left px-4 py-3.5 rounded-xl transition-all font-medium text-sm flex items-center gap-3 ${slide === item.id
                      ? "bg-red-50 text-primary shadow-sm"
                      : "text-gray-600 hover:bg-gray-100/50"
                      }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </button>
                ))}

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl py-6"
                    onClick={logOut}
                  >
                    <LogOut className="mr-3 h-5 w-5" /> Logout
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 h-full">
          {/* Desktop Sidebar */}
          <div className="hidden lg:flex w-full lg:w-72 xl:w-80 flex-col gap-6 shrink-0">
            {/* User Profile Card */}
            <div className="bg-white rounded-[2rem] p-6 soft-shadow border border-gray-100 flex flex-col items-center text-center gap-4 group relative overflow-hidden">
              {/* Hero Level Progress - Sublte gradient bar at top */}
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gray-100">
                <div 
                  className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-1000"
                  style={{ width: `${Math.min(((userData?.donationCount || 0) / 10) * 100, 100)}%` }}
                ></div>
              </div>

              {!userData?.fullName ? (
                <div className="flex flex-col items-center gap-4 w-full">
                  <Skeleton className="h-20 w-20 rounded-full" />
                  <div className="space-y-2 w-full">
                    <Skeleton className="h-4 w-3/4 mx-auto" />
                    <Skeleton className="h-4 w-1/2 mx-auto" />
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Avatar className="h-20 w-20 border-4 border-white shadow-xl group-hover:scale-105 transition-transform duration-300 ring-2 ring-red-50">
                      <AvatarFallback className="bg-gradient-to-br from-red-600 to-rose-400 text-white font-bold text-2xl">
                        {getInitials(userData?.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    {/* Level Badge Overlay */}
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-lg border border-red-50">
                      <div className="bg-primary text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center">
                        {Math.floor((userData?.donationCount || 0) / 5) + 1}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col w-full">
                    <h3 className="text-xl font-bold text-gray-900 truncate">{userData?.fullName}</h3>
                    <span className="text-sm font-medium text-gray-400">@{userData?.userName}</span>
                    
                    <div className="mt-4 flex flex-col gap-3">
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                         <span className="px-3 py-1 bg-red-50 text-primary text-[10px] font-black uppercase tracking-tighter rounded-full border border-red-100/50">
                          Verified Donor
                        </span>
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-tighter rounded-full border border-blue-100/50">
                          {userData?.donationCount || 0} Donations
                        </span>
                      </div>
                      
                      {userData?.donationCount > 0 && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2 w-full text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => certificateRef.current?.downloadCertificate(userData)}
                        >
                          <Download className="mr-2 h-4 w-4" /> Download Certificate
                        </Button>
                      )}

                      {/* Badge Shelf */}
                      <div className="mt-2 flex justify-center gap-3">
                        {userData?.donationCount >= 1 && (
                          <div className="group/badge relative" title="Bronze Donor: 1+ Donations">
                            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shadow-sm group-hover/badge:scale-110 group-hover/badge:bg-orange-100 transition-all cursor-help">
                              <Droplets size={20} />
                            </div>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white"></div>
                          </div>
                        )}
                        {userData?.donationCount >= 5 && (
                          <div className="group/badge relative" title="Silver Donor: 5+ Donations">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm group-hover/badge:scale-110 group-hover/badge:bg-slate-100 transition-all cursor-help">
                              <Droplets size={20} />
                            </div>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-slate-400 rounded-full border-2 border-white"></div>
                          </div>
                        )}
                        {userData?.donationCount >= 10 && (
                          <div className="group/badge relative" title="Gold Donor: 10+ Donations">
                            <div className="w-10 h-10 rounded-xl bg-yellow-50 border border-yellow-100 flex items-center justify-center text-yellow-600 shadow-sm group-hover/badge:scale-110 group-hover/badge:bg-yellow-100 transition-all cursor-help">
                              <Droplets size={20} />
                            </div>
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full border-2 border-white"></div>
                          </div>
                        )}
                        {(userData?._count?.donors == 0 && userData?.donationCount == 0) && (
                          <p className="text-[10px] text-gray-400 font-medium">No badges earned yet. Donate to level up!</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Navigation Menu */}
            <div className="bg-white rounded-[2rem] p-3 soft-shadow border border-gray-100 flex flex-col gap-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSlide(item.id)}
                  className={`text-left px-5 py-3.5 rounded-2xl transition-all font-bold text-[14px] flex items-center justify-between group ${slide === item.id
                    ? "bg-red-50 text-primary shadow-sm"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl transition-colors ${slide === item.id ? "bg-white shadow-sm" : "bg-gray-50 group-hover:bg-white"}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    {item.label}
                  </div>
                  {slide === item.id && <ChevronRight size={16} className="animate-in fade-in slide-in-from-left-2" />}
                </button>
              ))}

              <div className="mt-4 pt-4 border-t border-gray-50 px-2 flex flex-col gap-2">
                <a 
                  href="https://t.me/bloodjunctionalerts" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-full flex items-center justify-start px-5 py-4 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-2xl font-bold transition-all"
                >
                  <Send className="mr-3 h-5 w-5" /> Telegram Alerts
                </a>
                <Button
                  variant="ghost"
                  className="w-full justify-start px-5 py-6 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-2xl font-bold"
                  onClick={logOut}
                >
                  <LogOut className="mr-3 h-5 w-5" /> Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Donations", count: userData?.donationCount || 0, icon: Droplets, color: "text-red-600", bg: "bg-red-50" },
                { label: "Requests", count: userData?._count?.requests || 0, icon: Heart, color: "text-rose-600", bg: "bg-rose-50" },
                { label: "Blogs", count: userData?._count?.blogs || 0, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
                { label: "Impact", count: (userData?._count?.events || 0) + (userData?._count?.newses || 0), icon: Activity, color: "text-orange-600", bg: "bg-orange-50" },
              ].map((stat, i) => (
                <div key={i} className="bg-white rounded-3xl p-5 border border-gray-100 soft-shadow flex items-center gap-4 hover-lift">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <div className="text-xl font-black text-gray-900 leading-none">{loader ? "-" : stat.count}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex-1 bg-white rounded-[2.5rem] soft-shadow border border-gray-100 p-6 md:p-10 min-h-[600px] relative overflow-hidden">
              {/* Background Decorative Element */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-50/30 rounded-full blur-3xl -z-0 pointer-events-none -mr-32 -mt-32"></div>

              <div className="relative z-10 w-full h-full">
                {loader ? (
                  <div className="h-full w-full flex flex-col justify-center items-center py-32">
                    <CustomLoader size={64} text="Syncing your data..." />
                  </div>
                ) : (
                  <div className="h-full animate-in fade-in duration-700 slide-in-from-bottom-6">
                    {Slides(userData)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

