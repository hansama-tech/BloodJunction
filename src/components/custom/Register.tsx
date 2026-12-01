"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { Checkbox } from "@/components/ui/checkbox";
import { usePublicFormMessages, usePublicText } from "@/lib/public-page-text";
import { AuthInput, AuthMessage, AuthPassword, AuthSubmit, authEmailPattern, authFieldValue } from "./AuthControls";

export default function Register({ onRegistered }: { onRegistered: (email: string) => void }) {
  const text = usePublicText();
  const validation = usePublicFormMessages();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fullName = authFieldValue(event, "fullName").trim();
    const email = authFieldValue(event, "email").trim();
    const password = authFieldValue(event, "password");
    const confirmation = authFieldValue(event, "confirmation");
    setError("");
    if (fullName.length < 2) { setError("Full name must be at least 2 characters"); return; }
    if (!authEmailPattern.test(email)) { setError("Enter a valid email address."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    if (!accepted) { setError("Please accept the terms and conditions"); return; }

    setBusy(true);
    try {
      const { data } = await axios.post("/api/user/register", {
        fullName, email, password, userName: fullName.toLowerCase().replace(/\s+/g, "_"),
      });
      if (!data?.success) {
        setError(typeof data?.message === "string" ? data.message : "Registration failed. Please try again.");
        return;
      }
      onRegistered(email);
    } catch (requestError) {
      const message = axios.isAxiosError(requestError) ? requestError.response?.data?.message : undefined;
      setError(typeof message === "string" ? message : "Registration failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <h1 className="bj-title">{text("Create Account")}</h1>
        <p className="bj-description">{text("Sign up for a new BloodJunction account")}</p>
      </div>
      {error && <AuthMessage>{text(error)}</AuthMessage>}
      <form {...validation} onSubmit={register} className="space-y-3" aria-busy={busy}>
        <div className="grid gap-3 sm:grid-cols-2">
          <AuthInput id="register-name" name="fullName" label={text("Full Name")} autoComplete="name" maxLength={120} required />
          <AuthInput id="register-email" name="email" label={text("Email address")} type="email" autoComplete="email" maxLength={254} required />
          <AuthPassword id="register-password" name="password" label={text("Password")} autoComplete="new-password" required />
          <AuthPassword id="register-confirm" name="confirmation" label={text("Confirm password")} autoComplete="new-password" required />
        </div>
        <div className="flex items-start gap-2">
          <Checkbox id="terms" className="mt-1" checked={accepted} onCheckedChange={(checked) => setAccepted(checked === true)} aria-labelledby="terms-label" />
          <label htmlFor="terms" id="terms-label" className="cursor-pointer text-sm leading-relaxed text-slate-700">
            {text("I agree to the")}{" "}
            <Link href="/term-of-service" className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary">{text("Terms")}</Link>
            {" "}{text("and")}{" "}
            <Link href="/privacy-policy" className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary">{text("Privacy Policy")}</Link>
          </label>
        </div>
        <AuthSubmit busy={busy} label={text("Create Account")} busyLabel={text("Creating account…")} />
      </form>
    </div>
  );
}
