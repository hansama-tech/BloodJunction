"use client";
import { usePublicText, usePublicFormMessages } from "@/lib/public-page-text";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { AuthMessage, AuthPassword, AuthSubmit } from "@/components/custom/AuthControls";
import AuthRecoveryCard from "../../AuthRecoveryCard";
import { clearClientAuthSession } from "@/lib/client-auth";

export default function SetNewPassword() {
  const uiText = usePublicText();
  const validation = usePublicFormMessages();
  const token = useParams<{ password: string }>().password;
  const [status, setStatus] = useState<"checking" | "ready" | "expired" | "error" | "done">("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    axios.post("/api/user/reset_tokan", { tokanId: token }, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setStatus(data.success ? "ready" : "expired"); })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setSaving(true);
    setError("");
    try {
      await axios.put("/api/user/upadete_password", { passResToken: token, password });
      clearClientAuthSession();
      setPassword("");
      setConfirmation("");
      setStatus("done");
    } catch (error) {
      setError(axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message : "Could not update your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthRecoveryCard title={uiText("Choose a new password")} backHref="/login" backLabel={uiText("Back to login")}>
      {status === "checking" && <p role="status" className="text-sm text-slate-600">{uiText("Checking your reset link…")}</p>}
      {status === "done" && <div className="space-y-3">
        <AuthMessage tone="success">{uiText("Your password has been updated.")}</AuthMessage>
        <Button asChild className="h-11 w-full rounded-lg"><Link href="/login">{uiText("Sign in")}</Link></Button>
      </div>}
      {(status === "expired" || status === "error") && <div className="space-y-3">
        <AuthMessage>{uiText(status === "expired" ? "This reset link has expired or was already used." : "Could not check your reset link.")}</AuthMessage>
        <Button asChild variant="outline" className="min-h-11 w-full rounded-lg"><Link href="/login/resetPassword">{uiText("Request a new link")}</Link></Button>
      </div>}
      {status === "ready" && <form {...validation} onSubmit={submit} className="space-y-3" aria-busy={saving}>
        <AuthPassword id="new-password" label={uiText("New password")} autoComplete="new-password" minLength={8} required
          value={password} onChange={(event) => setPassword(event.target.value)} />
        <AuthPassword id="confirm-password" label={uiText("Confirm password")} autoComplete="new-password" minLength={8} required
          value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
        {error && <AuthMessage>{uiText(error)}</AuthMessage>}
        <AuthSubmit busy={saving} label={uiText("Update password")} busyLabel={uiText("Updating…")} />
      </form>}
    </AuthRecoveryCard>
  );
}
