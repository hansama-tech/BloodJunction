import fs from "fs";
import path from "path";

const root = "src/app/bloodbank-panel";
const oldHeader = fs.readFileSync("/tmp/page-old.tsx", "utf8").split("\n").slice(0, 76).join("\n");
const hook = fs.readFileSync(path.join(root, "useBloodBankPanelState.ts"), "utf8");
const rs = hook.lastIndexOf("  return {");
const re = hook.indexOf("\n  };", rs);
const allKeys = hook
  .slice(rs, re)
  .split("\n")
  .map((l) => l.trim().replace(/,$/, ""))
  .filter((k) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(k));

const tabConds = {
  DashboardTab: "dashboard",
  InventoryTab: "inventory",
  RequestsTab: "requests",
  DonorsTab: "donors",
  UnitsTab: "units",
  CampsTab: "camps",
  ReportsTab: "reports",
  SettingsTab: "settings",
};

function usedKeys(content) {
  const used = [];
  for (const k of allKeys) {
    if (new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(content)) used.push(k);
  }
  return used;
}

for (const [name, cond] of Object.entries(tabConds)) {
  const filePath = path.join(root, "tabs", `${name}.tsx`);
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, "utf8");
  const innerMatch = content.match(/return \(\n([\s\S]*)\n  \);\n\}/);
  if (!innerMatch) {
    console.warn("no inner", name);
    continue;
  }
  const inner = innerMatch[1];
  const used = usedKeys(inner);
  const destructure = used.map((k) => `    ${k},`).join("\n");

  const imports = `${oldHeader}
import { useBloodBankPanel } from "../BloodBankPanelContext";
import { walkinGeoSeedFromBank, unitCardTheme, isoToDatetimeLocalValue, campVenueAddressLine } from "../panel-constants";
`;

  const newFile = `${imports}
export function ${name}() {
  const panel = useBloodBankPanel();
  if (panel.tab !== "${cond}") return null;
  const {
${destructure}
  } = panel;
  return (
${inner}
  );
}
`;
  fs.writeFileSync(filePath, newFile);
  console.log(name, used.length);
}
