import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ToastProvider } from "@/components/toast";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Linkhub Dashboard" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <ToastProvider>
      <DashboardShell
        user={{
          name: user.name,
          username: user.username,
          email: user.email,
          avatarUrl: user.avatarUrl,
          plan: user.plan,
          premiumUntil: user.premiumUntil,
        }}
      >
        {children}
      </DashboardShell>
    </ToastProvider>
  );
}
