"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";
import { useContentSubmission } from "@/lib/use-content-submission";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import "react-quill/dist/quill.snow.css";
import dynamic from "next/dynamic";
import LocationSelector from "@/components/custom/LocationSelector";
import { CalendarHeart, MapPin, Contact } from "lucide-react";
import { ContentImageUploadField } from "@/components/custom/ContentImageUploadField";

const DynamicReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const AddEvent = () => {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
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
  const { submit, submitting } = useContentSubmission(true);

  const addEvent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !address.trim() || !name.trim() || !email.trim() || !date || !desc.replace(/<[^>]*>/g, "").trim()) {
      toast({ title: uiText("Complete all required fields"), variant: "destructive" });
      return;
    }

    await submit("/api/event", {
      title: title.trim(), address: address.trim(), author: name.trim(), mobileNo, email: email.trim(),
      date, time, description: desc, image, fullAddress, latitude, longitude,
    }, "events", ({ status }) => toast({ title: uiText(status === "APPROVED" ? "Event published" : "Event submitted for review") }));
  };

  return (
    <div className="bj-page-compact">
      <main className="bj-container-narrow">

        {/* Page Header */}
        <div className="mb-3">
          <h1 className="bj-title">{uiText("Host a Donation Camp")}</h1>
          <p className="bj-description">
            {uiText("Organize a blood donation drive and make a massive impact. Register your camp or event details below so donors can find you!")}
          </p>
        </div>

        {/* Main Form Container */}
        <div className="bj-surface">
          <form {...validation} onSubmit={addEvent} className="bj-form bj-submission-form">

            {/* Section: Basic Details */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Event Overview")}</h2>
              </div>

              <div className="grid gap-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-title" className="text-gray-700 font-semibold">
                      {uiText("Event Title / Camp Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="event-title"
                      type="text"
                      placeholder={uiText("e.g. Mega Blood Donation Drive")}
                      required
                      className="bg-white"
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-organizer" className="text-gray-700 font-semibold">
                      {uiText("Organizer Name")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="event-organizer"
                      type="text"
                      placeholder={uiText("Organization or lead organizer")}
                      required
                      className="bg-white"
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <p id="event-description-label" className="text-sm font-semibold text-slate-700">{uiText("Event Description")} <span className="text-red-500">*</span></p>
                  <div role="group" aria-labelledby="event-description-label" className="min-w-0 overflow-hidden rounded-md border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-primary/30">
                    <DynamicReactQuill
                      theme="snow"
                      value={desc}
                      onChange={setDesc}
                      placeholder={uiText("Add description and special instructions for the donors...")}
                      className="prose-editor [&_.ql-editor]:min-h-24"
                    />
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-date" className="text-gray-700 font-semibold">
                      {uiText("Event Date")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="event-date"
                      type="date"
                      required
                      className="bg-white"
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-time" className="text-gray-700 font-semibold">
                      {uiText("Event Timing (Optional)")}
                    </Label>
                    <Input id="event-time"
                      type="text"
                      placeholder={uiText("e.g. 10:00 AM to 5:00 PM")}
                      className="bg-white"
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Section: Location & Schedule */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Venue / Location Details")}</h2>
              </div>

              <div className="grid gap-2.5">

                {/* Automatic Location Selector */}
                <div className="min-w-0 space-y-1">
                  <Label htmlFor="event-place-search" className="text-slate-700">{uiText("Search Venue Area")}</Label>
                  <LocationSelector compact inputId="event-place-search" inputDescriptionId="event-place-search-help"
                    onLocationSelect={(data) => {
                      setAddress(data.fullAddress || "");
                      setFullAddress(data.fullAddress || "");
                      setLatitude(data.coordinates?.[1] ?? null);
                      setLongitude(data.coordinates?.[0] ?? null);
                    }}
                  />
                  <p id="event-place-search-help" className="text-xs text-slate-600">{uiText("Please search to set precise coordinates for donors.")}</p>
                </div>

                {/* Event Full Address */}
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="event-address" className="text-gray-700 font-semibold">
                    {uiText("Full Venue Address")} <span className="text-red-500">*</span>
                  </Label>
                  <Textarea id="event-address"
                    placeholder={uiText("Enter precise venue name, hall number, building, society, street...")}
                    required
                    value={address}
                    className="bg-white"
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* 3. Media & Contact */}
            <div className="bj-form-section">
              <div className="bj-form-heading">
                <div className="rounded-md bg-slate-100 p-1.5 text-primary">
                  <Contact className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="bj-section-title">{uiText("Contact")}</h2>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">

                {/* Contact Controls */}
                <div className="space-y-3">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-phone" className="text-gray-700 font-semibold">
                      {uiText("Organizer Mobile")} <span className="text-red-500">*</span>
                    </Label>
                    <Input id="event-phone"
                      type="tel"
                      placeholder={uiText("Contact number for queries")}
                      required
                      className="bg-white"
                      onChange={(e) => setMobileNo(e.target.value)}
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="event-email" className="text-gray-700 font-semibold">{uiText("Email Address")} <span className="text-red-500">*</span></Label>
                    <Input id="event-email"
                      type="email"
                      required placeholder="organizer@email.com"
                      className="bg-white"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <ContentImageUploadField
                  label={uiText("Event Cover Image")}
                  hint={uiText("Upload an image for the event banner")}
                  imageUrl={image}
                  onImageUrlChange={setImage}
                  buttonLabel={uiText("Upload cover image")} heightClass="min-h-24"
                />

              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end border-t border-slate-200 pt-3">
              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {uiText(submitting ? "Submitting…" : "Publish Event")}
              </Button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
};

export default AddEvent;
