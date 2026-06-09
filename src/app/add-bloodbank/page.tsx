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
import Cookies from "js-cookie";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { useRouter } from "next/navigation";
import LocationSelector from "@/components/custom/LocationSelector";
import { Building2, MapPin, Contact, CheckCircle2 } from "lucide-react";
import { ContentImageUploadField } from "@/components/custom/ContentImageUploadField";

const AddBloodBank = () => {
  const [organization, setOrganization] = useState("");
  const [publicSlug, setPublicSlug] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [altMobileNo, setAltMobileNo] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [serviceTime, setServiceTime] = useState("");
  const [image, setImage] = useState("");
  const [licenseDocUrl, setLicenseDocUrl] = useState("");
  const [tokanId, setTokanId] = useState<any>("");

  const router = useRouter();

  // Auth check
  useEffect(() => {
    const tokanid = Cookies.get("userID");
    setTokanId(tokanid);
    if (!tokanid) {
      router.push("/login");
    }
  }, []);



  const SubmitBloodBank = async (e: any) => {
    e.preventDefault();
    if (
      !organization ||
      !state ||
      !district ||
      !city ||
      !pincode ||
      !address ||
      !mobileNo ||
      !tokanId
    ) {
      toast({
        title: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }
    try {
      const headers = bearerAuthHeaders();
      if (!headers) {
        toast({ title: "Please sign in again", variant: "destructive" });
        router.push("/login");
        return;
      }

      const res = await axios.post(
        "/api/bloodbank",
        {
          organization,
          ...(publicSlug.trim() ? { slug: publicSlug.trim() } : {}),
          state,
          district,
          city,
          pincode,
          fullAddress,
          latitude,
          longitude,
          address,
          mobileNo,
          altMobileNo,
          email,
          website,
          serviceTime,
          image,
          licenseDocUrl,
        },
        { headers }
      );
      const isAutoApproved = res.data?.data?.status === "APPROVED";
      toast({
        title: isAutoApproved
          ? "Branch Added & Auto-Approved! ✅"
          : "BloodBank Submitted Successfully ✅",
        description: isAutoApproved
          ? "Your new branch is live immediately since you already have a verified blood bank."
          : "Your registration is under review. Admin will verify and approve it shortly.",
        variant: "default",
      });
      window.location.reload();
    } catch (err) {
      toast({
        title: "Something Wrong",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-12">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 z-10">

        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <Building2 className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Register a <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Blood Bank</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Help the community locate reliable blood storage facilities. Add your organization&apos;s details to the directory.
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-t-3xl"></div>

          <form onSubmit={SubmitBloodBank} className="p-8 md:p-12">

            {/* 1. Basic Info */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-red-50 p-2 rounded-lg text-primary">
                  <Building2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Organization Info</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="organization">
                    Organization / Blood Bank Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                    type="text"
                    id="organization"
                    placeholder="Enter official organization name"
                    onChange={(e) => setOrganization(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="publicSlug">
                    Public friendly URL <span className="text-gray-400 font-normal">(optional)</span>
                  </Label>
                  <div className="flex h-12 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-sm">
                    <span className="px-4 flex items-center text-sm text-gray-500 font-semibold shrink-0">/blood-bank/</span>
                    <Input
                      className="border-0 rounded-none h-12 bg-white focus-visible:ring-0"
                      type="text"
                      id="publicSlug"
                      placeholder="red-cross-ahmedabad"
                      value={publicSlug}
                      onChange={(e) => setPublicSlug(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Leave empty to auto-generate from name and city.</p>
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 2. Location */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                  <MapPin className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Location Details</h2>
              </div>

              <div className="grid gap-8">

                {/* Automatic Location Selector */}
                <div className="w-full bg-blue-50/50 p-6 rounded-2xl border border-blue-100 shadow-sm relative overflow-visible z-20">
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <MapPin className="w-24 h-24 text-blue-800" />
                  </div>
                  <Label className="text-gray-900 font-bold text-lg block mb-4 relative z-10">
                    Search Regional Area <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative z-20">
                    <LocationSelector
                      onLocationSelect={(data) => {
                        setState(data.state || "");
                        setDistrict(data.district || "");
                        setCity(data.city || "");
                        setPincode(data.pincode || "");
                        setFullAddress(data.fullAddress || "");
                        setLatitude(data.coordinates?.[1] || null);
                        setLongitude(data.coordinates?.[0] || null);
                      }}
                    />
                  </div>
                  <p className="text-sm text-blue-800 mt-3 font-medium relative z-10 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> This sets up indexing in the correct district and city.
                  </p>
                </div>

                {/* Auto-filled Information Preview */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <Label className="text-xs text-gray-500 font-bold uppercase tracking-wider">State</Label>
                    <div className="font-semibold text-gray-900 mt-1">{state || <span className="text-gray-400 font-normal">Pending</span>}</div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 font-bold uppercase tracking-wider">District</Label>
                    <div className="font-semibold text-gray-900 mt-1">{district || <span className="text-gray-400 font-normal">Pending</span>}</div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 font-bold uppercase tracking-wider">City/Taluka</Label>
                    <div className="font-semibold text-gray-900 mt-1">{city || <span className="text-gray-400 font-normal">Pending</span>}</div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Pincode</Label>
                    <div className="font-semibold text-gray-900 mt-1">{pincode || <span className="text-gray-400 font-normal">Pending</span>}</div>
                  </div>
                </div>

                {/* Detailed Address */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold" htmlFor="address">
                    Full Venue Address <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="address"
                    placeholder="Enter precise venue name, building, street..."
                    required
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl min-h-[100px] p-4 shadow-sm"
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 3. Contact & Connectivity */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-green-50 p-2 rounded-lg text-green-600">
                  <Contact className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Contact & Connectivity</h2>
              </div>

              <div className="grid gap-6">

                {/* Mobile Numbers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="mobileno">
                      Primary Mobile No <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      id="mobileno"
                      placeholder="e.g. 9876543210"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="altmobileno">Alt Mobile No (Optional)</Label>
                    <Input
                      type="tel"
                      id="altmobileno"
                      placeholder="e.g. 9876543211"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setAltMobileNo(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email + Website */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="email">Email Address (Optional)</Label>
                    <Input
                      type="email"
                      id="email"
                      placeholder="contact@bloodbank.com"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="link">Website URL (Optional)</Label>
                    <Input
                      type="url"
                      id="link"
                      placeholder="https://..."
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>

                {/* Service Time + Picture */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold" htmlFor="serviceTime">Operating Hours</Label>
                    <Input
                      type="text"
                      id="serviceTime"
                      placeholder="e.g. 24/7 or 9am to 6pm"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setServiceTime(e.target.value)}
                    />
                  </div>
                  <ContentImageUploadField
                    id="picture"
                    label="Facility Image"
                    hint="Upload a photo of the blood bank facility"
                    imageUrl={image}
                    onImageUrlChange={setImage}
                    buttonLabel="Upload facility image"
                    heightClass="min-h-[120px]"
                  />
                  <div className="col-span-1 md:col-span-2 mt-4 pt-4 border-t border-gray-100">
                    <ContentImageUploadField
                      id="licenseDoc"
                      label="License / Certification Document (Required)"
                      hint="Upload a photo or screenshot of your official blood bank license or registration certificate. This is required for admin approval."
                      imageUrl={licenseDocUrl}
                      onImageUrlChange={setLicenseDocUrl}
                      buttonLabel="Upload License Document"
                      heightClass="min-h-[150px]"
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
                Register Blood Bank
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddBloodBank;
