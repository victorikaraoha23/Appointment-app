"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardLayoutRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("appointly_token");
    if (!token) {
      window.location.href = "/auth/login";
    } else {
      setAuthChecked(true);
    }
  }, []);

  if (!authChecked) {
    return null;
  }

  return <DashboardShell title="Dashboard">{children}</DashboardShell>;
}
