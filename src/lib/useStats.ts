"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { StatsData } from "./types";

interface UseStatsResult {
  data: StatsData | null;
  loading: boolean;
  error: string | null;
}

export function useStats(revision = 0): UseStatsResult {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const fetchStats = async () => {
      try {
        const response = await axios.get("/api/stats", { signal: controller.signal });
        if (controller.signal.aborted) return;
        setData(response.data.data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to fetch stats:", err);
        setError("Failed to load stats");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchStats();
    return () => controller.abort();
  }, [revision]);

  return { data, loading, error };
}
