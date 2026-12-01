"use client";

import { useCallback, useEffect, useState } from "react";

export function usePublicFeed<T>(url: string, resultKey = "data", refreshMs?: number) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;
    const load = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        const json = await response.json();
        if (!response.ok || json.success !== true || !Array.isArray(json[resultKey])) throw new Error();
        if (!controller.signal.aborted) {
          setData(json[resultKey]);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        inFlight = false;
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    setLoading(true);
    setError(false);
    void load();
    const timer = refreshMs ? window.setInterval(() => void load(), refreshMs) : undefined;
    return () => {
      controller.abort();
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [url, resultKey, refreshMs, attempt]);

  return { data, loading, error, retry };
}
