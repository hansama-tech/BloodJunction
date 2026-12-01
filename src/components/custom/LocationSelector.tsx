import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Navigation } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { usePanelText } from "@/lib/bloodbank-panel-text";
import { usePublicText } from "@/lib/public-page-text";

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
    panel?: boolean;
    inputId?: string;
    inputDescriptionId?: string;
    compact?: boolean;
}

// Ensure you add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file if using Mapbox
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
const LOCATION_PROVIDER = process.env.NEXT_PUBLIC_LOCATION_PROVIDER || "openstreetmap";

const LocationSelector: React.FC<LocationSelectorProps> = ({
    onLocationSelect,
    defaultAddress = "",
    placeholder = "Search for your city, village, or area...",
    panel = false,
    inputId,
    inputDescriptionId,
    compact = false,
}) => {
    const panelText = usePanelText();
    const publicText = usePublicText();
    const tr = panel ? panelText : publicText;
    const [query, setQuery] = useState(defaultAddress);
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchFailed, setSearchFailed] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [locating, setLocating] = useState(false);

    useEffect(() => {
        setQuery(defaultAddress);
    }, [defaultAddress]);

    useEffect(() => {
        const controller = new AbortController();
        setSearchFailed(false);
        if (query.trim().length <= 2 || !isOpen || locating) {
            setResults([]);
            setLoading(false);
            return () => controller.abort();
        }
        setResults([]);
        setLoading(true);
        const delayDebounceFn = setTimeout(async () => {
                try {
                    let url: string;
                    if (LOCATION_PROVIDER === "mapbox") {
                        url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=IN&types=place,postcode,locality,neighborhood`;
                    } else {
                        url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&countrycodes=in&limit=5`;
                    }
                    const response = await fetch(url, { signal: controller.signal });
                    if (!response.ok) throw new Error("Location search failed");
                    const data = await response.json();
                    const matches = LOCATION_PROVIDER === "mapbox" ? data.features : data;
                    if (!controller.signal.aborted) setResults(Array.isArray(matches) ? matches : []);
                } catch {
                    if (!controller.signal.aborted) setSearchFailed(true);
                } finally {
                    if (!controller.signal.aborted) setLoading(false);
                }
        }, 500);

        return () => {
            controller.abort();
            clearTimeout(delayDebounceFn);
        };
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
                title: tr("Geolocation not supported"),
                description: tr("Your browser does not support location services."),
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
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
                    );
                    if (!response.ok) throw new Error("Location details unavailable");
                    const data = await response.json();

                    if (data?.display_name) {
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
                            title: tr("Location detected"),
                            description: tr("Found: {0}", [city || district]),
                        });
                    } else throw new Error("Location details unavailable");
                } catch {
                    toast({
                        title: tr("Error"),
                        description: tr("Could not fetch address details for your location."),
                        variant: "destructive"
                    });
                } finally {
                    setLocating(false);
                }
            },
            (error) => {
                toast({
                    title: tr("Location Error"),
                    description: tr(error.code === 1 ? "Location permission was denied. Search or type an area to continue." : "Could not access your location."),
                    variant: "destructive",
                });
                setLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <div className="relative w-full">
            <div className="relative">
                <MapPin aria-hidden="true" className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-gray-400 ${compact ? "left-2 h-4 w-4" : "left-3 h-5 w-5"}`} />
                <Input
                    id={inputId}
                    aria-describedby={inputDescriptionId}
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    aria-label={tr(placeholder)}
                    onKeyDown={(event) => {
                        if (event.key === "Escape" && isOpen) {
                            event.stopPropagation();
                            setIsOpen(false);
                        }
                        if (event.key === "Enter" && isOpen && results.length > 0) {
                            event.preventDefault();
                            handleSelect(results[0]);
                        }
                    }}
                    placeholder={tr(placeholder)}
                    className={`w-full border-gray-200 focus-visible:ring-primary ${compact ? "h-10 pl-7 pr-9 text-base sm:text-sm" : "h-12 pl-10 pr-12 text-md shadow-sm"}`}
                />
                <div className={`absolute top-1/2 flex -translate-y-1/2 items-center gap-2 ${compact ? "right-1" : "right-3"}`}>
                    {loading || locating ? (
                        <Loader2 className="animate-spin text-primary w-5 h-5" />
                    ) : (
                        <button
                            type="button"
                            onClick={handleCurrentLocation}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                            title={tr("Use my current location")}
                            aria-label={tr("Use my current location")}
                        >
                            <Navigation size={18} />
                        </button>
                    )}
                </div>
            </div>

            {isOpen && !loading && !locating && searchFailed && (
                <p role="status" className="mt-1 text-sm text-rose-700">{tr("Location suggestions are unavailable. Type the region if the form offers manual fields.")}</p>
            )}

            {/* Dropdown Results */}
            {isOpen && results.length > 0 && !locating && (
                <div className={`${panel ? "relative" : "absolute z-50 shadow-lg"} mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-slate-200 bg-white`}>
                    {results.map((feature, idx) => (
                        <button
                            type="button"
                            key={LOCATION_PROVIDER === "mapbox" ? feature.id : `osm-${idx}`}
                            onClick={() => handleSelect(feature)}
                            className="flex w-full min-w-0 flex-col gap-0.5 border-b border-slate-100 px-3 py-2 text-left hover:bg-red-50 focus-visible:bg-red-50 last:border-0"
                        >
                            <span className="font-semibold text-gray-900 text-left">
                                {LOCATION_PROVIDER === "mapbox"
                                    ? feature.text
                                    : (feature.name || (feature.display_name ? feature.display_name.split(',')[0] : tr("Unknown")))}
                            </span>
                            <span className="text-sm text-gray-500 truncate text-left">
                                {LOCATION_PROVIDER === "mapbox" ? feature.place_name : feature.display_name}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSelector;
