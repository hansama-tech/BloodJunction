"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import axios from "axios";
import Cookies from 'js-cookie';
import { bearerAuthHeaders } from "@/lib/client-auth";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import LocationSelector from "@/components/custom/LocationSelector";
import { CalendarHeart, MapPin, Image as ImageIcon, CheckCircle2, Contact } from "lucide-react";

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const AddEvent = () => {
  const [title, setTitle] = useState("");
  const [name, setName] = useState("")
  const [address, setAddress] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [mobileNo, setMobileNo] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [image, setImage] = useState("");
  const [desc, setDesc] = useState("");
  const [tokanId, setTokanId] = useState<any>("")
  const router = useRouter();

  useEffect(() => {
    const tokanid = Cookies.get('userID');
    setTokanId(tokanid);
    if (!tokanid) {
      router.push('/login');
    }
  }, [])

  const addEvent = async (e: any) => {
    e.preventDefault();
    if (!title || !address || !name || !email || !date || !desc || !tokanId) {
      toast({
        title: "Please fill all required fields",
        variant: "destructive",
      });
    } else {
      try {
        const headers = bearerAuthHeaders();
        if (!headers) {
          router.push("/login");
          return;
        }
        axios.post(
          "/api/event",
          {
            title: title,
            address: address,
            author: name,
            mobileNo: mobileNo,
            email: email,
            date: date,
            time: time,
            description: desc,
            image: image,
            fullAddress,
            latitude,
            longitude,
          },
          { headers }
        );
        toast({
          title: "Event Add Successfully  ✅",
          variant: "default",
        });
        window.location.reload();
      } catch (err) {
        toast({
          title: "Something Wrong",
          variant: "destructive",
        });
      }
    }
  };



  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-12">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 z-10">

        {/* Page Header */}
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-4 md:mb-6 shadow-inner">
            <CalendarHeart className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Host a <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Donation Camp</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Organize a blood donation drive and make a massive impact. Register your camp or event details below so donors can find you!
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-12">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400"></div>

          <form onSubmit={addEvent} className="p-6 md:p-12">

            {/* Section: Basic Details */}
            <div className="mb-8 md:mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-red-50 p-2 rounded-lg text-primary">
                  <CalendarHeart className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Event Overview</h2>
              </div>

              <div className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Event Title / Camp Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. Mega Blood Donation Drive"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Organizer Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Organization or lead organizer"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Event Description</Label>
                  <div className="bg-gray-50 rounded-xl overflow-hidden shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                    <DynamicReactQuill
                      theme="snow"
                      value={desc}
                      onChange={setDesc}
                      placeholder="Add description and special instructions for the donors..."
                      className="border-0 prose-editor"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Event Date <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Event Timing (Optional)
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. 10:00 AM to 5:00 PM"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm text-gray-500"
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-8 md:my-10" />

            {/* Section: Location & Schedule */}
            <div className="mb-8 md:mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                  <MapPin className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Venue / Location Details</h2>
              </div>

              <div className="grid gap-8">

                {/* Automatic Location Selector */}
                <div className="w-full bg-blue-50/50 p-6 rounded-2xl border border-blue-100 shadow-sm relative overflow-visible z-20">
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <MapPin className="w-24 h-24 text-blue-800" />
                  </div>
                  <Label className="text-gray-900 font-bold text-lg block mb-4 relative z-10">
                    Search Venue Area <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative z-20">
                    <LocationSelector
                      onLocationSelect={(data) => {
                        setAddress(data.fullAddress || "");
                        setFullAddress(data.fullAddress || "");
                        setLatitude(data.coordinates?.[1] || null);
                        setLongitude(data.coordinates?.[0] || null);
                      }}
                    />
                  </div>
                  <p className="text-sm text-blue-800 mt-3 font-medium relative z-10 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Please search to set precise coordinates for donors.
                  </p>
                </div>

                {/* Event Full Address */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">
                    Full Venue Address <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    placeholder="Enter precise venue name, hall number, building, society, street..."
                    required
                    value={address}
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl min-h-[100px] p-4 shadow-sm"
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 3. Media & Contact */}
            <div className="mb-12">
              <div className="flex items-center gap-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-green-50 p-2 rounded-lg text-green-600">
                    <Contact className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Contact</h2>
                </div>
                <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
                  <div className="bg-purple-50 p-2 rounded-lg text-purple-600">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Banner Image</h2>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">

                {/* Contact Controls */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Organizer Mobile <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      placeholder="Contact number for queries"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">Contact Email (Optional)</Label>
                    <Input
                      type="email"
                      placeholder="organizer@email.com"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Banner Upload */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold block mb-2">Event Cover Image (URL)</Label>
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center h-[175px] transition-colors hover:bg-gray-100 hover:border-gray-400">
                    <ImageIcon className="w-10 h-10 text-gray-400 mb-3" />
                    <p className="text-sm text-gray-500 font-medium mb-4">Paste an image URL for the event banner</p>
                    <Input
                      type="url"
                      placeholder="https://..."
                      className="w-full bg-white shadow-sm border-gray-200"
                      onChange={(e) => setImage(e.target.value)}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end pt-6 border-t border-gray-100">
              <Button
                type="submit"
                className="w-full md:w-auto h-14 px-12 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                Publish Event
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddEvent;
