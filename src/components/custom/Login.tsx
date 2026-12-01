"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { Checkbox } from "@/components/ui/checkbox";
import { hasClientAuthSession, setClientAuthSession } from "@/lib/client-auth";
import { usePublicFormMessages, usePublicText } from "@/lib/public-page-text";
import { AuthInput, AuthMessage, AuthPassword, AuthSubmit, authEmailPattern, authFieldValue } from "./AuthControls";

type LoginProps = { next: string | null; forPanel: boolean; sessionNeeded: boolean; registrationEmail: string };

export default function Login({ next, forPanel, sessionNeeded, registrationEmail }: LoginProps) {
  const text = usePublicText();
  const validation = usePublicFormMessages();
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (next && hasClientAuthSession()) window.location.replace(next);
  }, [next]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const email = authFieldValue(event, "email").trim();
    const password = authFieldValue(event, "password");
    setError("");

    if (!authEmailPattern.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setBusy(true);
    let redirecting = false;
    try {
      const { data } = await axios.post("/api/user/login", { email, password });
      if (!data?.success) {
        setError(typeof data?.message === "string" ? data.message : "Login failed. Please try again.");
        return;
      }
      const { id, fullName, token } = data.data ?? {};
      if (!id || !token) {
        setError("Login failed. Please try again.");
        return;
      }
      setClientAuthSession(String(id), String(fullName ?? ""), token, rememberMe);
      let destination = next ?? "/";
      if (!next) {
        try {
          const access = await axios.get("/api/bloodbank/accessible", { headers: { Authorization: `Bearer ${token}` } });
          if (access.data?.data?.length) destination = "/bloodbank-panel";
        } catch {
          // A signed-in user can still reach the rest of the site.
        }
      }
      window.location.replace(destination);
      redirecting = true;
    } catch (requestError) {
      const message = axios.isAxiosError(requestError) ? requestError.response?.data?.message : undefined;
      setError(typeof message === "string" ? message : "Login failed. Please try again.");
    } finally {
      if (!redirecting) setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <h1 className="bj-title">{text(forPanel ? "Sign in to Blood Bank Panel" : "Sign in")}</h1>
        <p className="bj-description">{text(forPanel ? "Continue with your blood bank account." : "Sign in to your BloodJunction account")}</p>
      </div>
      {registrationEmail && <AuthMessage tone="success">{text("Account created successfully! Please sign in.")}</AuthMessage>}
      {sessionNeeded && !registrationEmail && <p role="status" className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700">
        {text("Please sign in again to continue.")}
      </p>}
      {error && <AuthMessage>{text(error)}</AuthMessage>}
      <form {...validation} onSubmit={signIn} className="space-y-3" aria-busy={busy}>
        <AuthInput id="login-email" name="email" label={text("Email address")} type="email" autoComplete="username"
          placeholder={text("Enter your email")} defaultValue={registrationEmail} maxLength={254} required />
        <AuthPassword id="login-password" name="password" label={text("Password")} autoComplete="current-password"
          placeholder={text("Enter your password")} required />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <label className="inline-flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <Checkbox id="remember" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(checked === true)} />
            {text("Remember me")}
          </label>
          <Link href={next ? "/login/resetPassword?next=" + encodeURIComponent(next) : "/login/resetPassword"}
            className="inline-flex min-h-8 items-center rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary">
            {text("Forgot password?")}
          </Link>
        </div>
        <AuthSubmit busy={busy} label={text("Sign in")} busyLabel={text("Signing in…")} />
      </form>
    </div>
  );
}
