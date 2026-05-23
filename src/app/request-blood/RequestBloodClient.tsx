"use client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import React, { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import LocationSelector from "@/components/custom/LocationSelector";
import { Stethoscope, Droplets, MapPin, Contact, CheckCircle2 } from "lucide-react";
import { formatBloodQuantityUnits } from "@/lib/blood-request-quantity";

const RequestBlood = () => {
  const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];

  const [patientName, setPatientName] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [bloodGroup, setBoodGroup] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [hospitalAdd, setHospitalAdd] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [unitsRequired, setUnitsRequired] = useState("");
  const [quantityNote, setQuantityNote] = useState("");
  const [needDate, setNeedDate] = useState("");
  const [priorityType, setPriorityType] = useState("Urgent");
  const [email, setEmail] = useState("");
  const [message, setMassage] = useState("");
  const [tokanId, setTokanId] = useState<any>("");

  const router = useRouter();

  // Auth check
  useEffect(() => {
    const tokanid = Cookies.get("userID");
    setTokanId(tokanid);
    if (!tokanid) {
      router.push("/login");
    }

    setPriorityType("Urgent")
  }, []);

  // Auth check
  const SubmitBloodRequest = async (e: any) => {
    e.preventDefault();
    if (
      !patientName ||
      !doctorName ||
      !bloodGroup ||
      !state ||
      !district ||
      !city ||
      !pincode ||
      !hospitalAdd ||
      !unitsRequired ||
      !mobileNo ||
      !priorityType ||
      !needDate ||
      !tokanId
    ) {
      toast({
        title: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }
    try {
      await axios.post("/api/requestblood", {
        patientName,
        DoctorName: doctorName,
        bloodGroup,
        state,
        district,
        city,
        pincode,
        fullAddress,
        latitude,
        longitude,
        hospitalAddress: hospitalAdd,
        bloodQuantity: formatBloodQuantityUnits(Number(unitsRequired)),
        mobileNo,
        priorityType,
        email,
        needDate,
        message: [message, quantityNote.trim() ? `Doctor note: ${quantityNote.trim()}` : ""].filter(Boolean).join("\n"),
        userId: tokanId,
      });
      toast({
        title: "Blood Request Successfully ✅",
        variant: "default",
      });
      window.location.reload();
    } catch (err) {
      toast({
        title: "Something went wrong",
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

      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 z-10">

        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <Droplets className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Request <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Blood</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            In need of blood? Fill out the form below with the patient&apos;s details and we will help connect you with donors in your area.
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-t-3xl"></div>

          <form onSubmit={SubmitBloodRequest} className="p-4 sm:p-8 md:p-12">

            {/* 1. Patient & Medical Details */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-red-50 p-2 rounded-lg text-primary">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Patient & Medical Details</h2>
              </div>

              <div className="grid gap-6">

                {/* Patient & Doctor Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Patient Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Enter patient name"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setPatientName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Doctor Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      placeholder="Enter doctor's name"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setDoctorName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Blood Group & Quantity */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Required Blood Group <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(value) => setBoodGroup(value)} required>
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
                      Units required (bags) <span className="text-red-500">*</span>
                    </Label>
                    <Select value={unitsRequired} onValueChange={setUnitsRequired} required>
                      <SelectTrigger className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium">
                        <SelectValue placeholder="How many bags?" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        {["1", "2", "3", "4", "5"].map((n) => (
                          <SelectItem key={n} value={n} className="font-semibold">
                            {n === "5" ? "5+ units" : `${n} unit${n === "1" ? "" : "s"}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">1 unit = one whole blood bag (~350 ml). Banks issue full bags only.</p>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-gray-700 font-semibold">Doctor note (optional)</Label>
                    <Input
                      type="text"
                      placeholder="e.g. ~600 ml advised — bank will issue 2 units"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      value={quantityNote}
                      onChange={(e) => setQuantityNote(e.target.value)}
                    />
                  </div>
                </div>

                {/* Date Need & Priority */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      When is it needed? <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setNeedDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Priority Level <span className="text-red-500">*</span>
                    </Label>
                    <Select defaultValue="Urgent" onValueChange={(value) => setPriorityType(value)} required>
                      <SelectTrigger className="bg-orange-50 border-orange-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-bold text-orange-700">
                        <SelectValue placeholder="Select Priority" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        <SelectItem value="Urgent" className="font-bold text-red-600 focus:bg-red-50 focus:text-red-700">Urgent</SelectItem>
                        <SelectItem value="Normal" className="font-medium text-gray-700">Normal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 2. Hospital & Location */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                  <MapPin className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Hospital & Location</h2>
              </div>

              <div className="grid gap-8">

                {/* Automatic Location Selector */}
                <div className="w-full bg-blue-50/50 p-6 rounded-2xl border border-blue-100 shadow-sm relative overflow-visible z-20">
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <MapPin className="w-24 h-24 text-blue-800" />
                  </div>
                  <Label className="text-gray-900 font-bold text-lg block mb-4 relative z-10">
                    Search Hospital City/Area <span className="text-red-500">*</span>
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
                    <CheckCircle2 className="w-4 h-4" /> This will automatically locate the State, District, City, and Pincode.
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

                {/* Hospital Full Address */}
                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">
                    Hospital Name & Precise Address <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    placeholder="Enter full hospital name, ward number, floor, building layout, street..."
                    required
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl min-h-[120px] p-4 shadow-sm"
                    onChange={(e) => setHospitalAdd(e.target.value)}
                  />
                </div>

              </div>
            </div>

            <hr className="border-gray-100 my-10" />

            {/* 3. Contact Details */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-green-50 p-2 rounded-lg text-green-600">
                  <Contact className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Contact Details</h2>
              </div>

              <div className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">
                      Contact Mobile Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      placeholder="10-digit mobile number"
                      required
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm font-medium"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-700 font-semibold">Contact Email (Optional)</Label>
                    <Input
                      type="email"
                      placeholder="your.email@example.com"
                      className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-12 px-4 shadow-sm"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-semibold">Additional Message / Note (Optional)</Label>
                  <Textarea
                    className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl min-h-[100px] p-4 shadow-sm"
                    placeholder="Any specific requirements or instructions for the donor..."
                    onChange={(e) => setMassage(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex flex-col items-end pt-6 border-t border-gray-100 gap-4">
              <Button
                type="submit"
                className="w-full md:w-auto h-14 px-12 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                Submit Blood Request
              </Button>
              <div className="w-full md:w-auto text-center md:text-right">
                <p className="text-sm font-medium text-gray-500">
                  Want faster responses? <br className="md:hidden" />
                  <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 font-bold underline underline-offset-4 decoration-2 transition-colors">
                    Join our Telegram Alerts Channel
                  </a>
                </p>
              </div>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default RequestBlood;
