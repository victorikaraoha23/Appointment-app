import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardLayoutRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell title="Dashboard">{children}</DashboardShell>;
}
