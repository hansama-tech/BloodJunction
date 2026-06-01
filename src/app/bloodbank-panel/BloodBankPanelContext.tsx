"use client";

import { createContext, useContext } from "react";
import type { useBloodBankPanelState } from "./useBloodBankPanelState";

export type BloodBankPanelContextValue = ReturnType<typeof useBloodBankPanelState>;

const BloodBankPanelContext = createContext<BloodBankPanelContextValue | null>(null);

export function BloodBankPanelProvider({
  value,
  children,
}: {
  value: BloodBankPanelContextValue;
  children: React.ReactNode;
}) {
  return <BloodBankPanelContext.Provider value={value}>{children}</BloodBankPanelContext.Provider>;
}

export function useBloodBankPanel() {
  const ctx = useContext(BloodBankPanelContext);
  if (!ctx) {
    throw new Error("useBloodBankPanel must be used within BloodBankPanelProvider");
  }
  return ctx;
}
