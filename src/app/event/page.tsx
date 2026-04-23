import { Metadata } from "next";
import EventClient from "./EventClient";

export const metadata: Metadata = {
  title: "Events",
  description: "Join our blood donation camps and community events to make a difference.",
};

export default function EventPage() {
  return <EventClient />;
}
