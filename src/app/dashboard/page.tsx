"use client";

import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardHome() {
  return (
    <DashboardShell title="Dashboard">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your availability and bookings.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="rounded-xl border border-input bg-card p-6">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Bookings this week</h3>
            <p className="text-2xl font-bold text-foreground">0</p>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Upcoming</h3>
            <p className="text-2xl font-bold text-foreground">0</p>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Cancellations</h3>
            <p className="text-2xl font-bold text-foreground">0</p>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Revenue</h3>
            <p className="text-2xl font-bold text-foreground">$0</p>
          </div>
        </div>

        <div className="rounded-xl border border-input bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Recent bookings</h2>
          <p className="text-sm text-muted-foreground">No bookings yet. Share your booking link to get started.</p>
        </div>
      </div>
    </DashboardShell>
  );
}
