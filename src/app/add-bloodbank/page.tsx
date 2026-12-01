"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import React, { useState } from "react";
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
import LocationSelector from "@/components/custom/LocationSelector";
import { Building2, MapPin, Contact } from "lucide-react";
import { ContentImageUploadField } from "@/components/custom/ContentImageUploadField";

const AddBloodBank = () => {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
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
  const { submit, submitting } = useContentSubmission(true);

  function updateRegion(setValue: (value: string) => void, value: string) {
    setValue(value);
    setFullAddress("");
    setLatitude(null);
    setLongitude(null);
  }

  const SubmitBloodBank = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!organization.trim() || !state.trim() || !district.trim() || !city.trim() || !pincode.trim() || !address.trim() || !mobileNo.trim()) {
      toast({ title: uiText("Complete all required fields"), variant: "destructive" });
      return;
    }

    await submit("/api/bloodbank", {
      organization: organization.trim(),
      ...(publicSlug.trim() ? { slug: publicSlug.trim() } : {}),
      state: state.trim(), district: district.trim(), city: city.trim(), pincode: pincode.trim(),
      fullAddress, latitude, longitude, address: address.trim(), mobileNo: mobileNo.trim(),
      altMobileNo, email, website, serviceTime, image, licenseDocUrl,
    }, "banks", ({ status }) => {
      toast({ title: uiText(status === "APPROVED" ? "Blood bank approved" : "Blood bank submitted for review") });
    });
  };

  return (
    <div className="bj-page-compact">
      <main className="bj-container-narrow">

        {/* Page Header */}
        <div className="mb-3">
          <h1 className="bj-title">{uiText("Register a Blood Bank")}</h1>
          <p className="bj-description">
            {uiText("Help the community locate reliable blood storage facilities. Add your organization's details to the directory.")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface">
          <form {...validation} onSubmit={SubmitBloodBank} className="bj-form bj-submission-form">

            {/* 1. Basic Info */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Organization Info")}</h2>
              </div>

              <div className="space-y-3">
                <div className="min-w-0 space-y-1.5">
                  <Label className="text-gray-700 font-semibold" htmlFor="organization">
                    {uiText("Organization / Blood Bank Name")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    className="bg-white"
                    type="text"
                    id="organization"
                    placeholder={uiText("Enter official organization name")}
                    onChange={(e) => setOrganization(e.target.value)}
                    required
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <Label className="text-gray-700 font-semibold" htmlFor="publicSlug">
                    {uiText("Public friendly URL")} <span className="text-gray-400 font-normal">{uiText("(optional)")}</span>
                  </Label>
                  <div className="flex h-10 rounded-md border border-slate-200 bg-slate-50 focus-within:ring-2 focus-within:ring-primary">
                    <span className="flex shrink-0 items-center px-2.5 text-sm font-medium text-slate-600">/blood-bank/</span>
                    <Input
                      className="h-full rounded-l-none border-0 bg-white focus-visible:ring-0 focus-visible:ring-offset-0"
                      type="text"
                      id="publicSlug"
                      placeholder={uiText("red-cross-ahmedabad")}
                      value={publicSlug}
                      onChange={(e) => setPublicSlug(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-gray-500">{uiText("Leave empty to auto-generate from name and city.")}</p>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 2. Location */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Location Details")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Automatic Location Selector */}
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="bank-place-search" className="text-slate-700">{uiText("Search Regional Area")}</Label>
                  <LocationSelector compact inputId="bank-place-search" inputDescriptionId="bank-place-search-help"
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
                  <p id="bank-place-search-help" className="text-xs text-slate-600">{uiText("Select a search result or enter the region below.")}</p>
                </div>

                {/* Auto-filled Information Preview */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: "region-state", label: uiText("State"), value: state, setValue: setState },
                    { id: "region-district", label: uiText("District"), value: district, setValue: setDistrict },
                    { id: "region-city", label: uiText("City or taluka"), value: city, setValue: setCity },
                    { id: "region-pincode", label: uiText("Pincode"), value: pincode, setValue: setPincode },
                  ].map(({ id, label, value, setValue }) => (
                    <div key={id} className="space-y-1.5">
                      <Label htmlFor={id}>{label}</Label>
                      <Input id={id} value={value} onChange={(event) => updateRegion(setValue, event.target.value)} required />
                    </div>
                  ))}
                </div>

                {/* Detailed Address */}
                <div className="min-w-0 space-y-1.5">
                  <Label className="text-gray-700 font-semibold" htmlFor="address">
                    {uiText("Full Venue Address")} <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="address"
                    placeholder={uiText("Enter precise venue name, building, street...")}
                    required
                    className="bg-white"
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 3. Contact & Connectivity */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Contact className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Contact & Connectivity")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Mobile Numbers */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label className="text-gray-700 font-semibold" htmlFor="mobileno">
                      {uiText("Primary Mobile No")} <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      id="mobileno"
                      placeholder="e.g. 9876543210"
                      required
                      className="bg-white"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label className="text-gray-700 font-semibold" htmlFor="altmobileno">{uiText("Alt Mobile No (Optional)")}</Label>
                    <Input
                      type="tel"
                      id="altmobileno"
                      placeholder="e.g. 9876543211"
                      className="bg-white"
                      onChange={(e) => setAltMobileNo(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email + Website */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label className="text-gray-700 font-semibold" htmlFor="email">{uiText("Email Address (Optional)")}</Label>
                    <Input
                      type="email"
                      id="email"
                      placeholder="contact@bloodbank.com"
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label className="text-gray-700 font-semibold" htmlFor="link">{uiText("Website URL (Optional)")}</Label>
                    <Input
                      type="url"
                      id="link"
                      placeholder="https://..."
                      className="bg-white"
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>

                {/* Service Time + Picture */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label className="text-gray-700 font-semibold" htmlFor="serviceTime">{uiText("Operating Hours")}</Label>
                    <Input
                      type="text"
                      id="serviceTime"
                      placeholder={uiText("e.g. 24/7 or 9am to 6pm")}
                      className="bg-white"
                      onChange={(e) => setServiceTime(e.target.value)}
                    />
                  </div>
                  <ContentImageUploadField
                    id="picture"
                    label={uiText("Facility Image")}
                    hint={uiText("Upload a photo of the blood bank facility")}
                    imageUrl={image}
                    onImageUrlChange={setImage}
                    buttonLabel={uiText("Upload facility image")}
                    heightClass="min-h-24"
                  />
                  <div className="min-w-0 border-t border-slate-200 pt-2.5 sm:col-span-2">
                    <ContentImageUploadField
                      id="licenseDoc"
                      label={uiText("License / Certification Document (Required)")}
                      hint={uiText("Upload a photo or screenshot of your official blood bank license or registration certificate. This is required for admin approval.")}
                      imageUrl={licenseDocUrl}
                      onImageUrlChange={setLicenseDocUrl}
                      buttonLabel={uiText("Upload License Document")}
                      heightClass="min-h-24"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end border-t border-slate-200 pt-3">
              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {uiText(submitting ? "Submitting…" : "Register Blood Bank")}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddBloodBank;
