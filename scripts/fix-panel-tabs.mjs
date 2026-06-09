import fs from "fs";
import path from "path";

const root = "src/app/bloodbank-panel";
const hookSrc = fs.readFileSync(path.join(root, "useBloodBankPanelState.ts"), "utf8");
const returnStart = hookSrc.lastIndexOf("  return {");
const returnEnd = hookSrc.indexOf("\n  };", returnStart);
const keys = hookSrc
  .slice(returnStart, returnEnd)
  .split("\n")
  .map((l) => l.trim().replace(/,$/, ""))
  .filter((k) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(k));

function usedKeysIn(content) {
  const used = [];
  for (const k of keys) {
    if (new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(content)) used.push(k);
  }
  return used;
}

// Layout fix
let layout = fs.readFileSync(path.join(root, "BloodBankPanelLayout.tsx"), "utf8");
layout = layout.replace(
  /export function BloodBankPanelLayout\(\) \{\n  const p = useBloodBankPanel\(\);\n  const \{[\s\S]*?\} = p;\n\n  if \(loading\) return <CustomLoader \/>;\n\n    <div/,
  `export function BloodBankPanelLayout() {
  const panel = useBloodBankPanel();
  if (panel.loading) return <CustomLoader />;
  return <BloodBankPanelLayoutBody panel={panel} />;
}

function BloodBankPanelLayoutBody({ panel }: { panel: import("./BloodBankPanelContext").BloodBankPanelContextValue }) {
  const {
    ${keys.join(",\n    ")},
  } = panel;

  return (
    <div`
);
layout = layout.replace(/\n\}\n\}\s*$/, "\n}\n");
fs.writeFileSync(path.join(root, "BloodBankPanelLayout.tsx"), layout);

// Tab fixes
const tabDir = path.join(root, "tabs");
for (const file of fs.readdirSync(tabDir)) {
  if (!file.endsWith(".tsx")) continue;
  let content = fs.readFileSync(path.join(tabDir, file), "utf8");

  if (file === "InventoryTab.tsx") {
    content = `"use client";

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
`;
    fs.writeFileSync(path.join(tabDir, file), content);
    continue;
  }

  const innerMatch = content.match(/return \(\n([\s\S]*)\n  \);\n\}/);
  if (!innerMatch) {
    console.warn("skip", file);
    continue;
  }
  const inner = innerMatch[1];
  const used = usedKeysIn(inner);
  const cond = content.match(/p\.tab !== "([^"]+)"/)?.[1] ?? content.match(/if \(tab !==/) ;

  const tabName = file.replace(".tsx", "");
  const tabCond =
    {
      DashboardTab: "dashboard",
      RequestsTab: "requests",
      DonorsTab: "donors",
      UnitsTab: "units",
      CampsTab: "camps",
      ReportsTab: "reports",
      SettingsTab: "settings",
    }[tabName] ?? "";

  const newContent = `"use client";

import React from "react";
import { useBloodBankPanel } from "../BloodBankPanelContext";

export function ${tabName}() {
  const {
    tab,
    ${used.filter((k) => k !== "tab").join(",\n    ")},
  } = useBloodBankPanel();
  if (tab !== "${tabCond}") return null;
  return (
${inner}
  );
}
`;
  fs.writeFileSync(path.join(tabDir, file), newContent);
  console.log(file, "keys:", used.length);
}

console.log("Layout + tabs fixed");
