"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { usePublicFormMessages, usePublicText } from "@/lib/public-page-text";
import { safeNextPath } from "@/lib/client-auth";
import { AuthInput, AuthMessage, AuthSubmit } from "@/components/custom/AuthControls";
import TranslatedText from "@/components/custom/TranslatedText";
import AuthRecoveryCard from "../AuthRecoveryCard";

function ResetPasswordForm() {
  const text = usePublicText();
  const validation = usePublicFormMessages();
  const next = safeNextPath(useSearchParams().get("next"));
  const login = next ? "/login?next=" + encodeURIComponent(next) : "/login";
  const [status, setStatus] = useState<"form" | "loading" | "sent">("form");
  const [error, setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setStatus("loading");
    setError("");
    try {
      await axios.post("/api/user/reset_password", { email });
      setStatus("sent");
    } catch (requestError) {
      const message = axios.isAxiosError(requestError) ? requestError.response?.data?.message : undefined;
      setError(typeof message === "string" ? message : "Could not request a reset link. Try again.");
      setStatus("form");
    }
  }

  return (
    <AuthRecoveryCard title={text(status === "sent" ? "Check your email" : "Reset your password")}
      backLabel={text("Back to login")} backHref={login}
      description={status !== "sent" ? text("Enter the email address you use to sign in.") : undefined}>
      {status === "sent" ? <AuthMessage tone="success">
        {text("If an account exists for this address, you’ll receive a reset link by email. The link expires after 30 minutes.")}
      </AuthMessage> : (
        <form {...validation} onSubmit={send} className="space-y-3" aria-busy={status === "loading"}>
          <AuthInput id="reset-email" name="email" label={text("Email address")} type="email" autoComplete="email"
            placeholder={text("Enter your email")} maxLength={254} required />
          {error && <AuthMessage>{text(error)}</AuthMessage>}
          <AuthSubmit busy={status === "loading"} label={text("Send reset link")} busyLabel={text("Requesting…")} />
        </form>
      )}
    </AuthRecoveryCard>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<p role="status" className="mx-auto my-5 text-sm text-slate-600"><TranslatedText text="Loading…" /></p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
