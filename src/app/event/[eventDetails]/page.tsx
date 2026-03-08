"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import whyBlood from "../../../assets/whyBlood.jpg";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Copy, MapPin, Clock, Calendar, User, ArrowLeft, Share2, Loader, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import parser from "html-react-parser";
import { toast } from "@/components/ui/use-toast";

const EventDetailsPage = () => {
  const qs = useParams();
  const [currentUrl, setCurrentUrl] = useState("")
  const [eventId, setEventId] = useState<any>(qs.eventDetails);
  const [loder, setLoder] = useState(false);
  const [eventData, setEventData] = useState<any>({});


  useEffect(() => {
    const getEventData = async () => {
      try {
        setLoder(true);
        const responseData = await axios.get(`/api/event?eventId=${eventId}`);
        setEventData(responseData.data.data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoder(false);
      }
    };
    getEventData();
    setCurrentUrl(window.location.href);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    alert("Link copied to clipboard!");
  };

  if (loder) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gray-50">
        <Loader className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-gray-500 font-medium animate-pulse">Loading event details...</p>
      </div>
    );
  }

  if (!eventData || Object.keys(eventData).length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Event Not Found</h2>
        <p className="text-gray-500 mb-6 max-w-md">The event you are looking for might have been removed or is temporarily unavailable.</p>
        <Link href="/event">
          <Button className="rounded-full bg-primary hover:bg-red-700">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-40"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-20 w-80 h-80 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      {/* Hero Banner Section */}
      <div className="relative w-full h-[40vh] md:h-[50vh] bg-black">
        <Image
          src={eventData.image || whyBlood}
          alt={eventData.title || "Event Image"}
          fill
          className="object-cover opacity-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>

        <div className="absolute top-6 left-6 z-20">
          <Link href="/event">
            <Button variant="secondary" size="sm" className="rounded-full bg-white/20 hover:bg-white/40 text-white border-none backdrop-blur-md">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </Link>
        </div>

        <div className="absolute bottom-0 left-0 right-0 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5">
              <PartyPopper className="w-3 h-3" /> Event Details
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
            {eventData.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-200 text-sm md:text-base font-medium">
            {eventData.date && (
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <Calendar className="w-4 h-4 text-red-400" />
                {eventData.date}
              </div>
            )}
            {eventData.time && (
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <Clock className="w-4 h-4 text-orange-400" />
                {eventData.time}
              </div>
            )}
            {eventData.author && (
              <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <User className="w-4 h-4 text-blue-400" />
                {eventData.author}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 mb-8 flex flex-col md:flex-row gap-8">

          {/* Left Column: Description */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">About the Event</h2>

            <div className="prose prose-lg prose-red max-w-none text-gray-700">
              {eventData.description ? parser(eventData.description) : <p>No detailed description provided for this event.</p>}
            </div>
          </div>

          {/* Right Column: Key Details & Actions */}
          <div className="w-full md:w-80 shrink-0">
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 sticky top-24">
              <h3 className="font-bold text-gray-900 text-lg mb-4">Event Details</h3>

              <div className="space-y-5">
                {/* Location */}
                {eventData.address && (
                  <div className="flex gap-3 items-start">
                    <div className="bg-red-100 p-2 rounded-lg shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Location</p>
                      <p className="text-sm text-gray-600 mt-1 leading-relaxed">{eventData.address}</p>
                    </div>
                  </div>
                )}

                {/* Organization Note */}
                <div className="flex gap-3 items-start">
                  <div className="bg-blue-100 p-2 rounded-lg shrink-0 mt-0.5">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Organization</p>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">Pooja Hospital</p>
                  </div>
                </div>
              </div>

              <hr className="my-6 border-gray-200" />

              <h3 className="font-bold text-gray-900 text-sm mb-3">Share this Event</h3>
              <div className="flex gap-3">
                <Link
                  href={`whatsapp://send?text=Join this blood donation event: ${currentUrl}`}
                  className="flex-1 bg-[#25D366] hover:bg-[#20b958] text-white flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all shadow-lg shadow-green-200 hover:-translate-y-0.5"
                >
                  <Share2 className="w-4 h-4" /> WhatsApp
                </Link>

                <button
                  onClick={handleCopyLink}
                  className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

    </main>
  );
};

export default EventDetailsPage;
