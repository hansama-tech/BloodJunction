import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const bloodBankData = await db.bloodBank.create({ data });

    return NextResponse.json({ success: true, data: bloodBankData });
  } catch (err) {
    return NextResponse.json({ success: false, message: "something wrong " });
  }
}

// Haversine formula to calculate the distance between two latitude/longitude points in kilometers
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
    ;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const state = url.searchParams.get("state") || "";
    const district = url.searchParams.get("dist") || "";
    const city = url.searchParams.get("city") || "";
    const BlodBankId = url.searchParams.get("bloodbankId");

    // Radius search parameters
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const radiusParam = url.searchParams.get("radius");

    if (BlodBankId) {
      const bloodBankDetails = await db.bloodBank.findMany({
        where: {
          id: BlodBankId,
        },
      });
      return NextResponse.json({ success: true, data: bloodBankDetails });
    } else {
      // If we have precise coordinates and a radius limit
      if (latParam && lngParam && radiusParam && radiusParam !== "everywhere") {
        const searchLat = parseFloat(latParam);
        const searchLng = parseFloat(lngParam);
        const searchRadius = parseFloat(radiusParam);

        // Fetch all approved banks to filter in memory
        const allBanks = await db.bloodBank.findMany({
          where: {
            status: "APPROVED"
          }
        });

        const banksWithDistance = allBanks.map((bank) => {
          if (!bank.latitude || !bank.longitude) {
            return { ...bank, distance: Infinity };
          }
          const distance = getDistanceFromLatLonInKm(
            searchLat,
            searchLng,
            bank.latitude,
            bank.longitude
          );
          return { ...bank, distance };
        });

        const filteredBanks = banksWithDistance
          .filter((bank) => bank.distance <= searchRadius)
          .sort((a, b) => a.distance - b.distance);

        return NextResponse.json({ success: true, data: filteredBanks });

      } else {
        // Classic string-match fallback
        const bloodBankData = await db.bloodBank.findMany({
          where: {
            status: "APPROVED",
            state: state,
            district: district,
          },
        });
        return NextResponse.json({ success: true, data: bloodBankData });
      }
    }
  } catch (err) {
    console.log("Error in Blood Bank search", err);
    return NextResponse.json({ success: false, message: "something wrong" });
  }
}
