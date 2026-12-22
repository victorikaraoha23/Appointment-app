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
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Bookings this week</p>
                <p className="text-2xl font-bold text-foreground">0</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                📅
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-bold text-foreground">0</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald/10 flex items-center justify-center text-emerald-600">
                ⏰
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Cancellations</p>
                <p className="text-2xl font-bold text-foreground">0</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-rose/10 flex items-center justify-center text-rose-600">
                ❌
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Revenue</p>
                <p className="text-2xl font-bold text-foreground">$0</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-amber/10 flex items-center justify-center text-amber-600">
                💵
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-input bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent bookings</h2>
            <Button variant="outline" size="sm" asChild>
              <a href="/dashboard/availability">Manage availability</a>
            </Button>
          </div>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
              <p className="text-sm text-muted-foreground">Share your booking link to get started.</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
