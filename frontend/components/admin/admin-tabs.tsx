"use client";

import { Tabs } from "radix-ui";
import { useRequireLogin } from "@/lib/use-require-login";
import AdminDashboard from "./admin-dashboard";
import AgentOffice from "./office/agent-office";

const TABS = [
  { value: "office", label: "오피스" },
  { value: "status", label: "운영 현황" },
];

export default function AdminTabs() {
  if (!useRequireLogin()) return null;

  return (
    <Tabs.Root defaultValue="office">
      <Tabs.List
        aria-label="관리자 화면"
        className="bg-muted grid max-w-xs grid-cols-2 gap-1 rounded-xl p-1"
      >
        {TABS.map(({ value, label }) => (
          <Tabs.Trigger
            key={value}
            value={value}
            className="text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground focus-visible:ring-ring cursor-pointer rounded-lg px-2 py-2 text-sm font-medium outline-none focus-visible:ring-2 data-[state=active]:shadow-xs"
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {/* 다른 탭에 다녀와도 진행 단계가 남도록 오피스는 숨기기만 한다. */}
      <Tabs.Content
        value="office"
        forceMount
        className="mt-6 data-[state=inactive]:hidden"
      >
        <AgentOffice />
      </Tabs.Content>
      <Tabs.Content value="status" className="mt-6 max-w-6xl">
        <AdminDashboard />
      </Tabs.Content>
    </Tabs.Root>
  );
}
