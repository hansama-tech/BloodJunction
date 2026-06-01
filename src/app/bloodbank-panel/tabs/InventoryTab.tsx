"use client";

import React from "react";
import ProBloodBank from "@/components/custom/ProBloodBank";
import { useBloodBankPanel } from "../BloodBankPanelContext";

export function InventoryTab() {
  const { tab, inventoryUserData, loading } = useBloodBankPanel();
  if (tab !== "inventory") return null;
  return inventoryUserData ? (
    <ProBloodBank {...inventoryUserData} />
  ) : loading ? (
    <p className="text-gray-600">Loading…</p>
  ) : (
    <p className="text-gray-600">Select a branch or register a blood bank to manage inventory.</p>
  );
}
