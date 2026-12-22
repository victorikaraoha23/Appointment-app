"use client";

import { DashboardShell } from "@/components/dashboard-shell";

export default function BookingsPage() {
  return (
    <DashboardShell title="Bookings">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
            <p className="text-sm text-muted-foreground">
              All your upcoming and past appointments.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-input bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Upcoming appointments</h2>
          <p className="text-sm text-muted-foreground">No upcoming bookings yet.</p>
        </div>

        <div className="mt-6 rounded-xl border border-input bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Past appointments</h2>
          <p className="text-sm text-muted-foreground">No past bookings yet.</p>
        </div>
      </div>
    </DashboardShell>
  );
}
