"use client";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import RegionFields from "@/components/custom/RegionFields";
import { indiaToday } from "@/lib/public-directory";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useEffect, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import axios from "axios";
import { bearerAuthHeaders } from "@/lib/client-auth";
import LocationSelector from "@/components/custom/LocationSelector";
import { Heart, UserCircle, MapPin } from "lucide-react";
const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];

const DonateBlood = () => {
  const tr = usePublicText();
  const validation = usePublicFormMessages();
  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bloodGroup, setBoodGroup] = useState("");
  const [gender, setGender] = useState("");
  const [mobileNo, setMobileNo] = useState("");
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
  const [smsAlert, setSmsAlert] = useState("No");
  const [isChecked, setIsChecked] = useState(false);
  const [donorType, setDonorType] = useState<"myself" | "family">("myself");
  const donorTypeRef = useRef<"myself" | "family">("myself");
  const [userData, setUserData] = useState<{ fullName?: string; email?: string; bloodType?: string } | null>(null);
  const { submit, submitting } = useContentSubmission(true);

  const SubmitDoner = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim() || !bloodGroup || !isChecked || !gender || !mobileNo.trim() ||
        !bitrhDate || !weight || !state.trim() || !district.trim() || !city.trim() || !pincode.trim()) {
      toast({ title: tr("Complete the required fields and confirm consent"), variant: "destructive" });
      return;
    }
    await submit("/api/doner", {
      fullName, email, bloodGroup, gender, mobileNo, lastDonationDate: lastDonation, birthDate: bitrhDate,
      weight, state, district, city, pincode, village, fullAddress, latitude, longitude, smsAlert,
    }, "donations", () => toast({ title: tr("Donor registration saved") }));
  };

  useEffect(() => {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    const controller = new AbortController();
    axios.get("/api/user/register", { headers, signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted || !data.userData) return;
      const profile = data.userData;
      setUserData(profile);
      if (donorTypeRef.current === "myself") {
        setFullName((current) => current || profile.fullName || "");
        setEmail((current) => current || profile.email || "");
        setBoodGroup((current) => current || (bloodcat.includes(profile.bloodType) ? profile.bloodType : ""));
      }
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  const handleDonorTypeChange = (type: "myself" | "family") => {
    if (type === donorTypeRef.current) return;
    donorTypeRef.current = type;
    setDonorType(type);
    setFullName(type === "myself" ? userData?.fullName || "" : "");
    setEmail(type === "myself" ? userData?.email || "" : "");
    setBoodGroup(type === "myself" && userData?.bloodType && bloodcat.includes(userData.bloodType) ? userData.bloodType : "");
  };
  function updateRegion(setValue: (value: string) => void, value: string) {
    setValue(value);
    setFullAddress("");
    setLatitude(null);
    setLongitude(null);
  }


  return (
    <div className="bj-page-compact">
      <main className="bj-container-narrow">

        {/* Page Header */}
        <div className="mb-3">
          <h1 className="bj-title">{tr("Become a Donor")}</h1>
          <p className="bj-description">
            {tr("Register yourself or a family member in the blood donor directory.")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface">
          <form {...validation} onSubmit={SubmitDoner} className="bj-form bj-submission-form">

            {/* 0. Donor Selection Type */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              <div>
                <h2 className="text-sm font-semibold text-slate-950">{tr("Who is donating blood?")}</h2>
              </div>
              <div className="flex w-full rounded-md border border-slate-200 bg-white p-0.5 sm:w-auto">
                <button
                  type="button"
                  aria-pressed={donorType === "myself"}
                  onClick={() => handleDonorTypeChange("myself")}
                  className={`min-h-9 flex-1 rounded px-3 text-sm font-medium sm:flex-none ${
                    donorType === "myself" ? "bg-primary text-primary-foreground" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {tr("Myself")}
                </button>
                <button
                  type="button"
                  aria-pressed={donorType === "family"}
                  onClick={() => handleDonorTypeChange("family")}
                  className={`min-h-9 flex-1 rounded px-3 text-sm font-medium sm:flex-none ${
                    donorType === "family" ? "bg-primary text-primary-foreground" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {tr("Family")}
                </button>
              </div>
            </div>

            {/* 1. Donor Information */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <UserCircle className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{tr("Personal Information")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Name & Email */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-name" className="text-gray-700 font-semibold">
                      {tr("Full Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="donor-name"
                      type="text"
                      placeholder={tr("Enter legal name")}
                      required
                      value={fullName}
                      className="bg-white"
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-email" className="text-gray-700 font-semibold">{tr("Email Address (Optional)")}</Label>
                    <Input id="donor-email"
                      type="email"
                      value={email}
                      placeholder="your.email@example.com"
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Blood Group & Gender */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-group" className="text-gray-700 font-semibold">
                      {tr("Blood Group")} <span className="text-red-500">*</span>
                    </Label>
                    <Select value={bloodGroup} onValueChange={(value) => setBoodGroup(value)} required>
                      <SelectTrigger id="donor-group" className="bg-white">
                        <SelectValue placeholder={tr("Select Blood Group")} />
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

                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-gender" className="text-gray-700 font-semibold">
                      {tr("Gender")} <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(value) => setGender(value)} required>
                      <SelectTrigger id="donor-gender" className="bg-white">
                        <SelectValue placeholder={tr("Select Gender")} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        <SelectItem value="Male">{tr("Male")}</SelectItem>
                        <SelectItem value="Female">{tr("Female")}</SelectItem>
                        <SelectItem value="Other">{tr("Other")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Birth Date & Weight */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-birth-date" className="text-gray-700 font-semibold">
                      {tr("Date of Birth")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="donor-birth-date"
                      type="date"
                      max={indiaToday()}
                      required
                      className="bg-white"
                      onChange={(e) => setBitrhDate(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="donor-weight" className="text-gray-700 font-semibold">
                        {tr("Weight (kg)")} <span className="text-red-500">*</span>
                      </Label>
                    </div>
                    <Input id="donor-weight"
                      type="number"
                      min={1}
                      step="any"
                      placeholder={tr("e.g. 65")}
                      required
                      className="bg-white"
                      onChange={(e) => setWeight(e.target.value)}
                    />
                  </div>
                </div>

                {/* Mobile & Last Donation */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-phone" className="text-gray-700 font-semibold">
                      {tr("Mobile Number")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="donor-phone"
                      type="tel"
                      placeholder={tr("10-digit mobile number")}
                      required
                      className="bg-white"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-last-donation" className="text-gray-700 font-semibold">{tr("Last Donation Date (Optional)")}</Label>
                    <Input id="donor-last-donation"
                      type="date"
                      max={indiaToday()}
                      className="bg-white"
                      onChange={(e) => setLastDonation(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 2. Location Information */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{tr("Location Details")}</h2>
              </div>

              <div className="grid gap-2.5">
                {/* Automatic Location Selector */}
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="donor-place-search" className="text-slate-700">{tr("Search Your Area Location")}</Label>
                  <LocationSelector compact inputId="donor-place-search" inputDescriptionId="donor-place-search-help"
                    onLocationSelect={(data) => {
                      setState(data.state || "");
                      setDistrict(data.district || "");
                      setCity(data.city || "");
                      setPincode(data.pincode || "");
                      setVillage(data.village || "");
                      setFullAddress(data.fullAddress || "");
                      setLatitude(data.coordinates?.[1] ?? null);
                      setLongitude(data.coordinates?.[0] ?? null);
                    }}
                  />
                  <p id="donor-place-search-help" className="text-xs text-slate-600">{tr("Choose a search result or enter your region below.")}</p>
                </div>

                <RegionFields fields={[
                  { id: "donor-state", label: tr("State"), value: state, onChange: (value) => updateRegion(setState, value) },
                  { id: "donor-district", label: tr("District"), value: district, onChange: (value) => updateRegion(setDistrict, value) },
                  { id: "donor-city", label: tr("City or taluka"), value: city, onChange: (value) => updateRegion(setCity, value) },
                  { id: "donor-pincode", label: tr("Pincode"), value: pincode, onChange: setPincode },
                ]} />

                {/* Village / Full Address */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-village" className="text-gray-700 font-semibold">
                      {tr("Area or village (optional)")}
                    </Label>
                    <Input id="donor-village"
                      placeholder={tr("Enter an area or village name")}
                      value={village}
                      className="bg-white"
                      onChange={(e) => setVillage(e.target.value)}
                    />
                  </div>

                  {/* SMS Alert */}
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="donor-alerts" className="font-semibold text-slate-700">{tr("Receive blood request alerts?")}</Label>
                      <Select value={smsAlert} onValueChange={setSmsAlert}>
                        <SelectTrigger id="donor-alerts" className="bg-white">
                          <SelectValue placeholder={tr("Select Option")} />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                          <SelectItem value="Yes" className="font-bold text-green-600">{tr("Yes, Notify Me")}</SelectItem>
                          <SelectItem value="No" className="font-bold text-gray-600">{tr("No Thanks")}</SelectItem>
                        </SelectContent>
                      </Select>
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Terms and Submit */}
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:flex-row md:items-center">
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
                  {tr("I confirm that the donor agreed to list their name, blood group, area and phone number in the public donor directory.")}
                </label>
              </div>

              <Button
                type="submit" disabled={submitting}
                className="w-full sm:w-auto"
              >
                {submitting ? tr("Saving…") : tr("Register as donor")}
              </Button>
            </div>

          </form>
        </div>
      </main >
    </div >
  );
};

export default DonateBlood;
