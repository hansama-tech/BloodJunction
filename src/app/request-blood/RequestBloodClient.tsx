"use client";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import RegionFields from "@/components/custom/RegionFields";
import { Button } from "@/components/ui/button";
import React, { useState } from "react";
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
import LocationSelector from "@/components/custom/LocationSelector";
import { Stethoscope, Droplets, MapPin, Contact } from "lucide-react";
import { formatBloodQuantityUnits } from "@/lib/blood-request-quantity";
import { indiaToday } from "@/lib/public-directory";

const RequestBlood = () => {
  const tr = usePublicText();
  const validation = usePublicFormMessages();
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
  const { submit, submitting } = useContentSubmission(true);

  const SubmitBloodRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const units = Number(unitsRequired);
    if (!Number.isInteger(units) || units < 1 || units > 100) {
      toast({ title: tr("Enter the required number of units"), variant: "destructive" });
      return;
    }
    if (!patientName.trim() || !bloodGroup || !state.trim() || !district.trim() || !city.trim() ||
        !pincode.trim() || !hospitalAdd.trim() || !mobileNo.trim() || !needDate) {
      toast({ title: tr("Complete all required fields"), variant: "destructive" });
      return;
    }

    await submit("/api/requestblood", {
      patientName, DoctorName: doctorName, bloodGroup, state, district, city, pincode,
      fullAddress, latitude, longitude, hospitalAddress: hospitalAdd,
      bloodQuantity: formatBloodQuantityUnits(units), mobileNo, priorityType, email, needDate,
      message: [message, quantityNote.trim() ? "Doctor note: " + quantityNote.trim() : ""].filter(Boolean).join("\n"),
    }, "requests", () => toast({ title: tr("Blood request published") }));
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
          <h1 className="bj-title">{tr("Request Blood")}</h1>
          <p className="bj-description">
            {tr("In need of blood? Fill out the form below with the patient's details and we will help connect you with donors in your area.")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface">
          <form {...validation} onSubmit={SubmitBloodRequest} className="bj-form bj-submission-form">

            {/* 1. Patient & Medical Details */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Stethoscope className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{tr("Patient & Medical Details")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Patient & Doctor Name */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-patient" className="text-gray-700 font-semibold">
                      {tr("Patient Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="request-patient"
                      type="text"
                      placeholder={tr("Enter patient name")}
                      required
                      className="bg-white"
                      onChange={(e) => setPatientName(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-doctor" className="text-gray-700 font-semibold">
                      {tr("Doctor Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="request-doctor"
                      type="text"
                      placeholder={tr("Enter doctor's name")}
                      required
                      className="bg-white"
                      onChange={(e) => setDoctorName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Blood Group & Quantity */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-group" className="text-gray-700 font-semibold">
                      {tr("Required Blood Group")} <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(value) => setBoodGroup(value)} required>
                      <SelectTrigger id="request-group" className="bg-white">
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
                    <Label htmlFor="request-units" className="text-gray-700 font-semibold">
                      {tr("Units required (bags)")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="request-units" aria-label={tr("Units required")} type="number" inputMode="numeric" min={1} max={100} step={1} required value={unitsRequired} onChange={(event) => setUnitsRequired(event.target.value)} />
                    <p className="text-xs text-gray-500">{tr("Enter the number of units advised by your hospital.")}</p>
                  </div>
                  <div className="min-w-0 space-y-1.5 sm:col-span-2">
                    <Label htmlFor="request-note" className="text-gray-700 font-semibold">{tr("Doctor note (optional)")}</Label>
                    <Input id="request-note"
                      type="text"
                      placeholder={tr("Optional details from the hospital")}
                      className="bg-white"
                      value={quantityNote}
                      onChange={(e) => setQuantityNote(e.target.value)}
                    />
                  </div>
                </div>

                {/* Date Need & Priority */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-date" className="text-gray-700 font-semibold">
                      {tr("When is it needed?")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="request-date"
                      type="date"
                      min={indiaToday()}
                      required
                      className="bg-white"
                      onChange={(e) => setNeedDate(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-priority" className="text-gray-700 font-semibold">
                      {tr("Priority Level")} <span className="text-red-500">*</span>
                    </Label>
                    <Select defaultValue="Urgent" onValueChange={(value) => setPriorityType(value)} required>
                      <SelectTrigger id="request-priority" className="bg-white">
                        <SelectValue placeholder={tr("Select Priority")} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                        <SelectItem value="Urgent" className="font-bold text-red-600 focus:bg-red-50 focus:text-red-700">{tr("Urgent")}</SelectItem>
                        <SelectItem value="Normal" className="font-medium text-gray-700">{tr("Normal")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 2. Hospital & Location */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{tr("Hospital & Location")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Automatic Location Selector */}
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="request-place-search" className="text-slate-700">{tr("Search by place")}</Label>
                  <LocationSelector compact inputId="request-place-search" inputDescriptionId="request-place-search-help"
                    onLocationSelect={(data) => {
                      setState(data.state || "");
                      setDistrict(data.district || "");
                      setCity(data.city || "");
                      setPincode(data.pincode || "");
                      setFullAddress(data.fullAddress || "");
                      setLatitude(data.coordinates?.[1] ?? null);
                      setLongitude(data.coordinates?.[0] ?? null);
                    }}
                  />
                  <p id="request-place-search-help" className="text-xs text-slate-600">{tr("Choose a search result or enter the hospital region below.")}</p>
                </div>

                <RegionFields fields={[
                  { id: "request-state", label: tr("State"), value: state, onChange: (value) => updateRegion(setState, value) },
                  { id: "request-district", label: tr("District"), value: district, onChange: (value) => updateRegion(setDistrict, value) },
                  { id: "request-city", label: tr("City or taluka"), value: city, onChange: (value) => updateRegion(setCity, value) },
                  { id: "request-pincode", label: tr("Pincode"), value: pincode, onChange: setPincode },
                ]} />

                {/* Hospital Full Address */}
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="request-hospital" className="text-gray-700 font-semibold">
                    {tr("Hospital Name & Precise Address")} <span className="text-red-500">*</span>
                  </Label>
                  <Textarea id="request-hospital"
                    placeholder={tr("Enter full hospital name, ward number, floor, building layout, street...")}
                    required
                    className="bg-white"
                    onChange={(e) => setHospitalAdd(e.target.value)}
                  />
                </div>

              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 3. Contact Details */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Contact className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{tr("Contact Details")}</h2>
              </div>

              <div className="grid gap-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-phone" className="text-gray-700 font-semibold">
                      {tr("Contact Mobile Number")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="request-phone"
                      type="tel"
                      placeholder={tr("10-digit mobile number")}
                      required
                      className="bg-white"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="request-email" className="text-gray-700 font-semibold">{tr("Contact Email (Optional)")}</Label>
                    <Input id="request-email"
                      type="email"
                      placeholder="your.email@example.com"
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="request-message" className="text-gray-700 font-semibold">{tr("Additional Message / Note (Optional)")}</Label>
                  <Textarea id="request-message"
                    className="bg-white"
                    placeholder={tr("Any specific requirements or instructions for the donor...")}
                    onChange={(e) => setMassage(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="grid items-start gap-2.5 border-t border-slate-200 pt-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0 space-y-1.5">
                <p className="text-sm text-slate-600">
                  {tr("The patient name, hospital, and contact number appear on the public request and can be included when it is shared. Use a contact number you have permission to publish.")}
                </p>
                <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium text-primary underline underline-offset-2">
                  {tr("Join our Telegram Alerts Channel")}
                </a>
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {submitting ? tr("Submitting…") : tr("Submit Blood Request")}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default RequestBlood;
