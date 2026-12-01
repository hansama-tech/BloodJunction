"use client";
import { usePublicText } from "@/lib/public-page-text";

import TranslatedText from "@/components/custom/TranslatedText";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import axios from "axios";
import { KeyRound, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { bearerAuthHeaders } from "@/lib/client-auth";
import type { ProfileDetails } from "@/app/profile/profile-types";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ProfileInfo({ profile, onSave, onSessionExpired }: {
  profile: ProfileDetails;
  onSave: (profile: ProfileDetails) => void;
  onSessionExpired: () => void;
}) {
  const uiText = usePublicText();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.fullName ?? "");
  const [username, setUsername] = useState(profile.userName ?? "");
  const [group, setGroup] = useState(profile.bloodType ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function startEditing() {
    setName(profile.fullName ?? "");
    setUsername(profile.userName ?? "");
    setGroup(profile.bloodType ?? "");
    setError("");
    setEditing(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const headers = bearerAuthHeaders();
    if (!headers) return onSessionExpired();
    setSaving(true);
    setError("");
    try {
      const { data } = await axios.put<{ data: ProfileDetails }>("/api/user/register", {
        id: profile.id, fullName: name.trim(), userName: username.trim(), bloodType: group || null,
      }, { headers });
      onSave(data.data);
      setEditing(false);
      toast({ title: uiText("Profile updated") });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return onSessionExpired();
      setError(axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message : "Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="profile-section">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="profile-section" className="text-lg font-semibold text-slate-950"><TranslatedText text={"Profile information"} /></h2>
        {!editing && <Button size="sm" variant="outline" onClick={startEditing}><Pencil className="mr-2 h-4 w-4" aria-hidden="true" /><TranslatedText text={"Edit profile"} /></Button>}
      </div>
      {editing ? (
        <form onSubmit={save} aria-busy={saving}>
          <fieldset disabled={saving} className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="profile-name"><TranslatedText text={"Full name"} /></Label><Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="name" /></div>
            <div className="space-y-1.5"><Label htmlFor="profile-username"><TranslatedText text={"Username"} /></Label><Input id="profile-username" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={60} autoComplete="username" /></div>
            <div className="space-y-1.5"><Label htmlFor="profile-email"><TranslatedText text={"Email address"} /></Label><Input id="profile-email" value={profile.email} readOnly type="email" /></div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-group"><TranslatedText text={"Blood group"} /></Label>
              <select id="profile-group" value={group} onChange={(e) => setGroup(e.target.value)} className="block h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value=""><TranslatedText text={"Not provided"} /></option>
                {bloodGroups.map((value) => <option key={value}>{value}</option>)}
              </select>
            </div>
          </fieldset>
          {error && <p role="alert" className="mt-3 text-sm text-rose-700">{uiText(error)}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" type="submit" disabled={saving || !name.trim()}>{saving ? uiText("Saving…") : uiText("Save changes")}</Button>
            <Button size="sm" variant="outline" type="button" disabled={saving} onClick={() => setEditing(false)}><TranslatedText text={"Cancel"} /></Button>
          </div>
        </form>
      ) : (
        <dl className="grid gap-x-5 divide-y divide-slate-100 rounded-xl border border-slate-200 px-4 sm:grid-cols-2 sm:divide-y-0">
          {[
            ["Full name", profile.fullName], ["Username", profile.userName ? "@" + profile.userName : null],
            ["Email address", profile.email], ["Blood group", profile.bloodType],
          ].map(([label, value]) => <div key={label} className="min-w-0 py-3"><dt className="text-sm text-slate-600">{uiText(String(label))}</dt><dd className="mt-0.5 break-words font-medium text-slate-950">{value || uiText("Not provided")}</dd></div>)}
        </dl>
      )}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" href="/login/resetPassword"><KeyRound className="h-4 w-4" aria-hidden="true" /><TranslatedText text={"Reset password"} /></Link>
      </div>
    </section>
  );
}
