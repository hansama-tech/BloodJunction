import { NextResponse } from "next/server";
import { db } from "../../../../db/connect";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    // Default new donors to available unless explicitly set
    const now = new Date();
    const payload = {
      ...data,
      isAvailable: typeof data?.isAvailable === "boolean" ? data.isAvailable : true,
      availabilityUpdatedAt: now,
    };
    const donerData = await db.bloodDonors.create({ data: payload });

    return NextResponse.json({ success: true, donerData });
  } catch (err) {
    return NextResponse.json({ success: false, message: err });
  }
}

// export async function DELETE(req: Request) {
//   const deletUser = await db.bloodDonors.deleteMany({});

//   return NextResponse.json({
//     success: true,
//     data: "delete complete",
//     deletUser,
//   });
// }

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
    const onlyAvailable = url.searchParams.get("available");

    // Radius search parameters
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const radiusParam = url.searchParams.get("radius");

    // If we have precise coordinates and a radius limit
    if (latParam && lngParam && radiusParam && radiusParam !== "everywhere") {
      const searchLat = parseFloat(latParam);
      const searchLng = parseFloat(lngParam);
      const searchRadius = parseFloat(radiusParam);

      // Fetch all donors (Since MongoDB via Prisma doesn't have native GeoSpatial $near queries set up by default)
      // We will filter them in application memory. For a huge database, you would use MongoDB 2dsphere indexes.
      const allDonors = await db.bloodDonors.findMany();

      const donorsWithDistance = allDonors.map((donor) => {
        if (!donor.latitude || !donor.longitude) {
          return { ...donor, distance: Infinity };
        }
        const distance = getDistanceFromLatLonInKm(
          searchLat,
          searchLng,
          donor.latitude,
          donor.longitude
        );
        return { ...donor, distance };
      });

      const filteredDonors = donorsWithDistance
        .filter((donor) => {
          // Prisma types may be stale until `prisma generate` runs after schema changes.
          // Treat as unknown here to avoid TS blocking runtime.
          const anyDonor = donor as any;
          if (onlyAvailable === "true") return anyDonor.isAvailable !== false;
          return true;
        })
        .filter((donor) => donor.distance <= searchRadius)
        .sort((a, b) => a.distance - b.distance);

      return NextResponse.json({ success: true, data: filteredDonors });
    } else {
      // Classic string-match fallback (Everywhere or no coordinates provided)
      const bloodDoner = await db.bloodDonors.findMany({
        where: {
          state: state,
          district: district,
          city: city,
          ...(onlyAvailable === "true" ? { isAvailable: true } : {}),
        }
      });
      return NextResponse.json({ success: true, data: bloodDoner });
    }
  } catch (err) {
    return NextResponse.json({ success: false, message: "something Wrong" })
  }
}
