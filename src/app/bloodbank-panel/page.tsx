"use client";

import { BloodBankPanelProvider } from "./BloodBankPanelContext";
import { BloodBankPanelLayout } from "./BloodBankPanelLayout";
import { useBloodBankPanelState } from "./useBloodBankPanelState";
import { PanelTextContext } from "@/lib/bloodbank-panel-text";
import messages from "@/locales/bloodbank-panel.json";

export default function BloodBankPanelPage() {
  return (
    <PanelTextContext.Provider value={messages}>
      <BloodBankPanel />
    </PanelTextContext.Provider>
  );
}

function BloodBankPanel() {
  const panel = useBloodBankPanelState();
  return (
    <BloodBankPanelProvider value={panel}>
      <BloodBankPanelLayout />
    </BloodBankPanelProvider>
  );
}
