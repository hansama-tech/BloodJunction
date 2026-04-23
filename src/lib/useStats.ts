"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { StatsData } from "./types";

interface UseStatsResult {
  data: StatsData | null;
  loading: boolean;
  error: string | null;
}

export function useStats(): UseStatsResult {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get("/api/stats");
        setData(response.data.data);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setError("Failed to load stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return { data, loading, error };
}
