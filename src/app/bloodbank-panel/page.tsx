"use client";

import { BloodBankPanelProvider } from "./BloodBankPanelContext";
import { BloodBankPanelLayout } from "./BloodBankPanelLayout";
import { useBloodBankPanelState } from "./useBloodBankPanelState";

export default function BloodBankPanelPage() {
  const panel = useBloodBankPanelState();
  return (
    <BloodBankPanelProvider value={panel}>
      <BloodBankPanelLayout />
    </BloodBankPanelProvider>
  );
}
