"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useEffect, useState } from "react";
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
import { Heart, UserCircle, MapPin, BadgeAlert, CheckCircle2 } from "lucide-react";
const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];

const DonateBlood = () => {
  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bloodGroup, setBoodGroup] = useState("");
  const [gender, setGender] = useState("");
  const [mobileNo, setMobileNo] = useState<any>(null);
  const [lastDonation, setLastDonation] = useState("");
  const [bitrhDate, setBitrhDate] = useState("");
  const [weight, setWeight] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [village, setVillage] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [smsAlert, setSmsAlert] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [tokanId, setTokanId] = useState<any>("");

  const [donorType, setDonorType] = useState<"myself" | "family">("myself");
  const [userData, setUserData] = useState<any>(null);

  const router = useRouter();

  // Submit
  const SubmitDoner = async (e: any) => {
    e.preventDefault();
    if (
      !fullName ||
      !bloodGroup ||
      !isChecked ||
      !gender ||
      !mobileNo ||
      !bitrhDate ||
      !weight ||
      !state ||
      !district ||
      !city ||
      !pincode ||
      !village ||
      !smsAlert ||
      !tokanId
    ) {
      toast({
        title: "Please fill all required fields",
        variant: "destructive",
      });
    } else {
      try {
        const headers = bearerAuthHeaders();
        if (!headers) {
          toast({ title: "Please sign in again", variant: "destructive" });
          router.push("/login");
          return;
        }

        await axios.post(
          "/api/doner",
          {
            fullName,
            email,
            bloodGroup,
            gender,
            mobileNo,
            lastDonationDate: lastDonation,
            birthDate: bitrhDate,
            weight,
            state,
            district,
            city,
            pincode,
            village,
            fullAddress,
            latitude,
            longitude,
            smsAlert,
          },
          { headers }
        );
        toast({ title: "Doner Submit Successfully ✅" });
        window.location.reload();
      } catch (err) {
        toast({ title: "Something went wrong", variant: "destructive" });
      }
    }
  };

  // Token check and User fetch
  useEffect(() => {
    const tokanid = Cookies.get("userID");
    setTokanId(tokanid);
    if (!tokanid) {
      router.push("/login");
    } else {
      const fetchUserData = async () => {
        try {
          const headers = bearerAuthHeaders();
          if (!headers) return;
          const res = await axios.get(`/api/user/register?id=${tokanid}`, { headers });
          if (res.data?.success && res.data?.userData) {
            setUserData(res.data.userData);
            if (donorType === "myself") {
              setFullName(res.data.userData.fullName || "");
              setEmail(res.data.userData.email || "");
              if (res.data.userData.bloodType && bloodcat.includes(res.data.userData.bloodType)) {
                setBoodGroup(res.data.userData.bloodType);
              }
            }
          }
        } catch (err) {
          console.error("Failed to fetch user data", err);
        }
      };
      fetchUserData();
    }
  }, []);

  const handleDonorTypeChange = (type: "myself" | "family") => {
    setDonorType(type);
    if (type === "myself" && userData) {
      setFullName(userData.fullName || "");
      setEmail(userData.email || "");
      if (userData.bloodType && bloodcat.includes(userData.bloodType)) {
        setBoodGroup(userData.bloodType);
      }
    } else if (type === "family") {
      setFullName("");
      setEmail("");
      setBoodGroup("");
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
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Become a <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Donor</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Your single donation can save up to three lives. Fill out the form below to register yourself as a blood donor in your area.
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-t-3xl"></div>

          <form onSubmit={SubmitDoner} className="p-4 sm:p-8 md:p-12">

            {/* 0. Donor Selection Type */}
            <div className="mb-10 p-6 bg-red-50/50 rounded-2xl border border-red-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Who is donating blood?</h3>
                <p className="text-sm text-gray-500">Register yourself or a family member using your account.</p>
              </div>
              <div className="flex w-full sm:w-auto bg-white p-1 rounded-xl shadow-sm border border-gray-200">
                <button
                  type="button"
                  onClick={() => handleDonorTypeChange("myself")}
                  className={`flex-1 sm:flex-none px-3 sm:px-6 py-2.5 rounded-lg text-[13px] sm:text-sm font-bold transition-all ${
                    donorType === "myself" ? "bg-red-600 text-white shadow-md" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  🙋‍♂️ Myself
                </button>
                <button
                  type="button"
                  onClick={() => handleDonorTypeChange("family")}
                  className={`flex-1 sm:flex-none px-3 sm:px-6 py-2.5 rounded-lg text-[13px] sm:text-sm font-bold transition-all ${
                    donorType === "family" ? "bg-red-600 text-white shadow-md" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  👨‍👩‍👧 Family
                </button>
              </div>
            </div>

            {/* 1. Donor Information */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-red-50 p-2 rounded-lg text-primary">
                  <UserCircle className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
              </div>

              <div className="grid gap-6">

                {/* Name & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Enter legal name"
                      required
                      value={fullName}
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">Email Address (Optional)</Label>
                    <Input
                      type="email"
                      value={email}
                      placeholder="your.email@example.com"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Blood Group & Gender */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Blood Group <span className="text-red-500">*</span>
                    </Label>
                    <Select value={bloodGroup} onValueChange={(value) => setBoodGroup(value)} required>
                      <SelectTrigger className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium">
                        <SelectValue placeholder="Select Blood Group" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        {bloodcat.map((x) => (
                          <SelectItem key={x} value={x} className="font-bold text-red-600 focus:bg-red-50 focus:text-red-700">
                            {x}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Gender <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(value) => setGender(value)} required>
                      <SelectTrigger className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Birth Date & Weight */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Date of Birth <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setBitrhDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-gray-700 font-semibold">
                        Weight (kg) <span className="text-red-500">*</span>
                      </Label>
                      <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Min 50kg</span>
                    </div>
                    <Input
                      type="number"
                      placeholder="e.g. 65"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setWeight(e.target.value)}
                    />
                  </div>
                </div>

                {/* Mobile & Last Donation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Mobile Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      placeholder="10-digit mobile number"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-semibold">Last Donation Date (Optional)</Label>
                <Input
                  type="date"
                  className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm text-gray-500"
                  onChange={(e) => setLastDonation(e.target.value)}
                />
              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 2. Location Information */}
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
                    Search Your Area Location <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative z-20">
                    <LocationSelector
                      onLocationSelect={(data) => {
                        setState(data.state || "");
                        setDistrict(data.district || "");
                        setCity(data.city || "");
                        setPincode(data.pincode || "");
                        setVillage(data.village || "");
                        setFullAddress(data.fullAddress || "");
                        setLatitude(data.coordinates?.[1] || null);
                        setLongitude(data.coordinates?.[0] || null);
                      }}
                    />
                  </div>
                  <p className="text-sm text-blue-800 mt-3 font-medium relative z-10 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> This will automatically locate and fill your State, District, City, and Pincode.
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

                {/* Village / Full Address */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Detailed Local Address <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      placeholder="Enter house number, building name, street, or specific area..."
                      required
                      value={village}
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl min-h-[100px] p-4 shadow-sm resize-none"
                      onChange={(e) => setVillage(e.target.value)}
                    />
                  </div>

                  {/* SMS Alert */}
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold block mb-2">Emergency SMS</Label>
                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex flex-col h-[100px] justify-center">
                      <div className="flex items-center gap-2 mb-2 text-orange-800 text-sm font-medium">
                        <BadgeAlert className="w-4 h-4" /> Receive alert messages? <span className="text-red-500">*</span>
                      </div>
                      <Select onValueChange={(value) => setSmsAlert(value)} required>
                        <SelectTrigger className="bg-white border-white focus:bg-white shadow-sm rounded-lg h-10 px-3 font-semibold text-gray-900">
                          <SelectValue placeholder="Select Option" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                          <SelectItem value="Yes" className="font-bold text-green-600">Yes, Notify Me</SelectItem>
                          <SelectItem value="No" className="font-bold text-gray-600">No Thanks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-8" />

            {/* Terms and Submit */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-200">
              <div className="flex items-start space-x-3 max-w-lg">
                <input
                  type="checkbox"
                  id="terms"
                  checked={isChecked}
                  required
                  className="w-5 h-5 mt-0.5 rounded border-gray-300 text-primary focus:ring-primary/20 transition-colors cursor-pointer"
                  onChange={(e) => setIsChecked(e.target.checked)}
                />
                <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed cursor-pointer select-none">
                  I hereby confirm that the information provided is correct to the best of my knowledge, and I voluntarily consent to donate blood and be contacted in emergencies.
                </label>
              </div>

              <Button
                type="submit"
                className="w-full md:w-auto h-14 px-10 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                Register as Donor
              </Button>
            </div>

          </form>
        </div>
      </main >
    </div >
  );
};

export default DonateBlood;
