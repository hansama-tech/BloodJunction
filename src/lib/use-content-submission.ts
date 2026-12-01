"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { finishProfileSubmission, type ProfileSubmissionSection } from "@/lib/profile-links";
import { usePublicText } from "@/lib/public-page-text";

export function useContentSubmission(localize = false) {
  const router = useRouter();
  const publicText = usePublicText();
  const tr = localize ? publicText : (message: string) => message;
  const inFlight = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  function loginPath() {
    return "/login?next=" + encodeURIComponent(window.location.pathname + window.location.search);
  }

  useEffect(() => {
    if (!bearerAuthHeaders()) router.replace(loginPath());
  }, [router]);

  async function submit(
    endpoint: string,
    payload: object,
    section: ProfileSubmissionSection,
    onSuccess: (data: { status?: string }) => void,
  ) {
    if (inFlight.current) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      router.replace(loginPath());
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const { data } = await axios.post(endpoint, payload, { headers });
      if (data?.success !== true) {
        toast({ title: tr("Could not submit"), description: tr("Your details are still here. Try submitting again."), variant: "destructive" });
        return;
      }
      onSuccess(data.data ?? {});
      finishProfileSubmission(section, router.replace);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        router.replace(loginPath());
        return;
      }
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast({
        title: tr("Could not submit"),
        description: tr(typeof message === "string" ? message : "Your details are still here. Try submitting again."),
        variant: "destructive",
      });
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return { submit, submitting };
}
