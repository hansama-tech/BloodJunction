import { Metadata } from "next";
import ProfileClient from "./ProfileClient";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your account, donation history, and preferences on Blood Junction.",
};

export default function ProfilePage() {
  return <ProfileClient />;
}
