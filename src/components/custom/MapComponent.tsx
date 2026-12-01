"use client";
import { usePublicText } from "@/lib/public-page-text";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";
import { latLngBounds } from "leaflet";
import Link from "next/link";
import { MapPin, Droplets, Phone } from "lucide-react";

interface MapItem {
  id: string;
  type: "DONOR" | "BLOODBANK";
  name: string;
  bloodGroup?: string;
  mobileNo?: string;
  address?: string;
  latitude: number;
  longitude: number;
}

interface MapComponentProps {
  items: MapItem[];
  center?: [number, number];
  zoom?: number;
}

// Component to dynamically adjust map center when items change
function MapController({ items, center, zoom }: { items: MapItem[], center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (items.length > 0) {
      // Calculate bounds
      const bounds = latLngBounds(items.map(i => [i.latitude, i.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    } else {
      map.setView(center, zoom);
    }
  }, [items, center, zoom, map]);
  return null;
}

export default function MapComponent({ items, center = [22.2587, 71.1924], zoom = 7 }: MapComponentProps) {
  const uiText = usePublicText();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-full h-full bg-gray-100 rounded-2xl animate-pulse flex items-center justify-center text-gray-400 font-medium">{uiText("Loading Map...")}</div>;

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative z-0">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController items={items} center={center} zoom={zoom} />
        {items.map((item) => (
          <Marker key={`${item.type}-${item.id}`} position={[item.latitude, item.longitude]}>
            <Popup className="rounded-xl">
              <div className="p-1 min-w-[200px]">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${item.type === 'DONOR' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                    {item.type}
                  </span>
                  {item.bloodGroup && (
                    <span className="px-2 py-0.5 text-[10px] font-black uppercase rounded-full bg-gray-900 text-white flex items-center gap-1">
                      <Droplets size={10} /> {item.bloodGroup}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-gray-900 mb-1">{item.name}</h3>
                {item.address && (
                  <p className="text-xs text-gray-600 mb-2 flex items-start gap-1">
                    <MapPin size={12} className="shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{item.address}</span>
                  </p>
                )}
                {item.type === 'DONOR' && (
                  <Link href={`/find-blood/${item.id}`} className="block w-full py-1.5 mt-2 bg-primary text-white text-center text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors">
                    {uiText("View Donor")}
                  </Link>
                )}
                {item.type === 'BLOODBANK' && (
                  <Link href={`/blood-bank/${item.id}`} className="block w-full py-1.5 mt-2 bg-blue-600 text-white text-center text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors">
                    {uiText("View Blood Bank")}
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
