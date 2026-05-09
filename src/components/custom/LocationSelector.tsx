import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Navigation } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { ToastAction } from "@/components/ui/toast";

interface LocationData {
    fullAddress: string;
    city: string;
    state: string;
    district: string;
    pincode: string;
    village: string;
    coordinates?: [number, number];
}

interface LocationSelectorProps {
    onLocationSelect: (data: LocationData) => void;
    defaultAddress?: string;
    placeholder?: string;
}

// Ensure you add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file if using Mapbox
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
const LOCATION_PROVIDER = process.env.NEXT_PUBLIC_LOCATION_PROVIDER || "openstreetmap";

const LocationSelector: React.FC<LocationSelectorProps> = ({
    onLocationSelect,
    defaultAddress = "",
    placeholder = "Search for your city, village, or area..."
}) => {
    const [query, setQuery] = useState(defaultAddress);
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [locating, setLocating] = useState(false);

    useEffect(() => {
        setQuery(defaultAddress);
    }, [defaultAddress]);

    useEffect(() => {
        // Debounce search
        const delayDebounceFn = setTimeout(async () => {
            if (query.length > 2 && isOpen && !locating) {
                setLoading(true);
                try {
                    if (LOCATION_PROVIDER === "mapbox") {
                        // Using Mapbox Geocoding API
                        const response = await fetch(
                            `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=IN&types=place,postcode,locality,neighborhood`
                        );
                        const data = await response.json();
                        setResults(data.features || []);
                    } else {
                        // Using OpenStreetMap Nominatim API
                        const response = await fetch(
                            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&countrycodes=in&limit=5`,
                            {
                                headers: {
                                    "User-Agent": "BloodBankApp/1.0 (admin@example.com)"
                                }
                            }
                        );
                        const data = await response.json();
                        setResults(data || []);
                    }
                } catch (error) {
                    console.error("Error fetching location data:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query, isOpen, locating]);

    const handleSelect = (feature: any) => {
        setIsOpen(false);

        if (LOCATION_PROVIDER === "mapbox") {
            setQuery(feature.place_name);

            // Extract required fields from Mapbox Context
            let city = "";
            let state = "";
            let district = "";
            let pincode = "";
            let village = feature.text; // Default the village/local area to the primary text

            feature.context?.forEach((ctx: any) => {
                if (ctx.id.startsWith("postcode")) pincode = ctx.text;
                if (ctx.id.startsWith("place")) city = ctx.text;
                if (ctx.id.startsWith("district")) district = ctx.text;
                if (ctx.id.startsWith("region")) state = ctx.text;
            });

            // If city isn't found in context, the feature itself might be the city
            if (!city && feature.place_type.includes("place")) {
                city = feature.text;
            }

            onLocationSelect({
                fullAddress: feature.place_name,
                city: city || district, // Fallback to district if city is empty
                state,
                district,
                pincode,
                village,
                coordinates: feature.geometry.coordinates as [number, number]
            });
        } else {
            // OpenStreetMap Nominatim Context Parsing
            setQuery(feature.display_name);

            const address = feature.address || {};
            const city = address.city || address.town || address.municipality || address.county || "";
            const district = address.state_district || address.county || "";
            const state = address.state || "";
            const pincode = address.postcode || "";
            const village = address.village || address.suburb || address.neighbourhood || feature.name || "";

            onLocationSelect({
                fullAddress: feature.display_name,
                city: city || district,
                state,
                district,
                pincode,
                village,
                coordinates: [parseFloat(feature.lon), parseFloat(feature.lat)]
            });
        }
    };

    const handleCurrentLocation = () => {
        if (!navigator.geolocation) {
            toast({
                title: "Geolocation not supported",
                description: "Your browser does not support location services.",
                variant: "destructive"
            });
            return;
        }

        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Reverse Geocoding using Nominatim
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
                        {
                            headers: {
                                "User-Agent": "BloodBankApp/1.0 (admin@example.com)"
                            }
                        }
                    );
                    const data = await response.json();

                    if (data) {
                        const address = data.address || {};
                        const city = address.city || address.town || address.village || address.suburb || address.municipality || "";
                        const district = address.state_district || address.county || "";
                        const state = address.state || "";
                        const pincode = address.postcode || "";
                        const village = address.suburb || address.neighbourhood || data.name || "";

                        setQuery(data.display_name);
                        onLocationSelect({
                            fullAddress: data.display_name,
                            city: city || district,
                            state,
                            district,
                            pincode,
                            village,
                            coordinates: [longitude, latitude]
                        });

                        toast({
                            title: "Location detected",
                            description: `Found: ${city || district}`,
                        });
                    }
                } catch (error) {
                    console.error("Reverse geocoding error:", error);
                    toast({
                        title: "Error",
                        description: "Could not fetch address details for your location.",
                        variant: "destructive"
                    });
                } finally {
                    setLocating(false);
                }
            },
            (error) => {
                console.error("Geolocation error:", error);
                let msg = "Could not access your location.";
                if (error.code === 1) {
                    msg = "Location access denied. Please click the lock icon in the address bar to enable.";
                    toast({
                        title: "Location Error",
                        description: msg,
                        variant: "destructive",
                        action: (
                            <ToastAction altText="Refresh page" onClick={() => window.location.reload()}>
                                Refresh Page
                            </ToastAction>
                        ),
                    });
                } else {
                    toast({
                        title: "Location Error",
                        description: msg,
                        variant: "destructive"
                    });
                }
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <div className="relative w-full">
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    className="pl-10 pr-12 h-12 text-md shadow-sm border-gray-200 focus-visible:ring-primary w-full"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {loading || locating ? (
                        <Loader2 className="animate-spin text-primary w-5 h-5" />
                    ) : (
                        <button
                            type="button"
                            onClick={handleCurrentLocation}
                            className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-primary rounded-lg transition-colors group relative"
                            title="Use my current location"
                        >
                            <Navigation size={18} />
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                Detect My Location
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {/* Dropdown Results */}
            {isOpen && results.length > 0 && !locating && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-100 max-h-60 overflow-y-auto">
                    {results.map((feature, idx) => (
                        <div
                            key={LOCATION_PROVIDER === "mapbox" ? feature.id : `osm-${idx}`}
                            onClick={() => handleSelect(feature)}
                            className="px-4 py-3 hover:bg-red-50 cursor-pointer border-b border-gray-50 last:border-0 flex flex-col gap-0.5"
                        >
                            <span className="font-semibold text-gray-900 text-left">
                                {LOCATION_PROVIDER === "mapbox"
                                    ? feature.text
                                    : (feature.name || (feature.display_name ? feature.display_name.split(',')[0] : 'Unknown'))}
                            </span>
                            <span className="text-sm text-gray-500 truncate text-left">
                                {LOCATION_PROVIDER === "mapbox" ? feature.place_name : feature.display_name}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSelector;
