import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({
    success: false,
    message: "Donation totals update when a blood bank records a collection for your donor registration.",
  }, { status: 410 });
}
