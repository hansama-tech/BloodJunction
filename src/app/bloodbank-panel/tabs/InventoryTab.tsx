"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React from "react";
import ProBloodBank from "@/components/custom/ProBloodBank";
import { useBloodBankPanel } from "../BloodBankPanelContext";

export function InventoryTab() {
  const tr = usePanelText();
  const { tab, activeBank, inventoryUserData, loading } = useBloodBankPanel();
  if (tab !== "inventory") return null;
  return inventoryUserData ? (
    <ProBloodBank key={activeBank?.id} {...inventoryUserData} compact />
  ) : loading ? (
    <PanelState loading>{tr("Loading inventory…")}</PanelState>
  ) : (
    <PanelState>{tr("Select a branch or register a blood bank to manage inventory.")}</PanelState>
  );
}
