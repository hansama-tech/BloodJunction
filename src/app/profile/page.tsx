"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut } from "lucide-react";
import ProfileInfo from "@/components/costom/ProfileInfo";
import ProBloodBank from "@/components/costom/ProBloodBank";
import ProBloodDonar from "@/components/costom/ProBloodDonar";
import ProBloodRequest from "@/components/costom/ProBloodRequest";
import ProEvant from "@/components/costom/ProEvant";
import ProBlog from "@/components/costom/ProBlog";
import ProNews from "@/components/costom/ProNews";
import axios from "axios";
import { Console } from "console";
import { toast } from "@/components/ui/use-toast";
import { Loader } from "lucide-react";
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

const ProfilePage = () => {
  const route = useRouter();
  const [slide, setSlide] = useState("profile-info");
  const [userId, setUserId] = useState<any>("");
  const [userData, setUserData] = useState<any>();
  const [loader, setLoader] = useState(false);
  const router = useRouter();

  const logOut = async () => {
    Cookies.remove('userID');
    setUserId('');
    window.location.replace("/");
  };



  const getUserData = async () => {
    setLoader(true);
    try {
      const data = await axios.get(`/api/user/register?id=${userId}`);
      setUserData(data.data.userData);
    } catch (err) {
      console.log(err);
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
        return <ProEvant {...userData} />;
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
    getUserData();
  }, [userId]);
  useEffect(() => {
    getUserData();
  }, [userId]);

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto">

        {/* Mobile Sidebar Trigger */}
        <div className="w-fit mb-6 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="bg-white hover:bg-red-50 text-gray-700 border-gray-200">
                <ChevronLeftSquare className="mr-2" /> Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="glass-panel w-[85vw] sm:w-[350px]">
              <SheetHeader className="text-left pb-6 border-b border-gray-100">
                <SheetTitle className="text-2xl font-bold text-gray-900 mt-4">My Profile</SheetTitle>
              </SheetHeader>

              <div className="mt-8 flex flex-col gap-2">
                {[
                  { id: "profile-info", label: "Profile Information" },
                  { id: "blood-donation", label: "Your Blood Donation" },
                  { id: "blood-request", label: "Your Blood Request" },
                  { id: "blood-bank", label: "Your Blood Bank" },
                  { id: "event", label: "Your Event" },
                  { id: "news", label: "Your News" },
                  { id: "blogs", label: "Your Blogs" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSlide(item.id)}
                    className={`text-left px-4 py-3 rounded-xl transition-all font-medium text-sm ${slide === item.id
                        ? "bg-red-50 text-primary"
                        : "text-gray-600 hover:bg-gray-100/50"
                      }`}
                  >
                    {item.label}
                  </button>
                ))}

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={logOut}
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Logout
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
            <div className="bg-white rounded-3xl p-6 soft-shadow border border-gray-100 flex items-center gap-4">
              {!userData?.email ? (
                <div className="flex items-center gap-4 w-full">
                  <Skeleton className="h-14 w-14 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              ) : (
                <>
                  <Avatar className="h-14 w-14 border-2 border-primary/10">
                    <AvatarFallback className="bg-red-50 text-primary font-bold text-lg">{getInitials(userData?.fullName)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col overflow-hidden text-ellipsis">
                    <h3 className="text-base font-bold text-gray-900 truncate">{userData?.fullName}</h3>
                    <span className="text-sm text-gray-500 truncate">{userData?.email}</span>
                  </div>
                </>
              )}
            </div>

            {/* Navigation Menu */}
            <div className="bg-white rounded-3xl p-4 soft-shadow border border-gray-100 flex flex-col gap-2">
              {[
                { id: "profile-info", label: "Profile Information" },
                { id: "blood-donation", label: "Your Blood Donation" },
                { id: "blood-request", label: "Your Blood Request" },
                { id: "blood-bank", label: "Your Blood Bank" },
                { id: "event", label: "Your Event" },
                { id: "news", label: "Your News" },
                { id: "blogs", label: "Your Blogs" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSlide(item.id)}
                  className={`text-left px-5 py-3.5 rounded-2xl transition-all font-medium text-[15px] ${slide === item.id
                      ? "bg-red-50 text-primary shadow-sm"
                      : "text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  {item.label}
                </button>
              ))}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <Button
                  variant="ghost"
                  className="w-full justify-start px-5 py-6 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-2xl"
                  onClick={logOut}
                >
                  <LogOut className="mr-3 h-5 w-5" /> Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 bg-white rounded-3xl soft-shadow border border-gray-100 p-6 md:p-8 min-h-[500px]">
            {loader ? (
              <div className="h-full w-full flex justify-center items-center py-20">
                <Loader className="animate-spin text-primary h-10 w-10" />
              </div>
            ) : (
              <div className="h-full animate-in fade-in duration-500 slide-in-from-bottom-4">
                {Slides(userData)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;



{/* <div className="loding_box animate-spin"></div> */ }
// {loader ? (
// <div className="min-h-[90vh] box_shadow border w-full p-5 md:p-10">
//   <div className="h-full flex  justify-center">
//     <Loader className="animate-spin text-red-700 h-full items-center  size-32" />
//   </div>
// </div>
// ) : (
//   <div>{Slides(userData)}</div>
// )}

