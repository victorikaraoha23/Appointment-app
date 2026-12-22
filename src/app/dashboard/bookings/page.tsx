"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([
    {
      id: "1",
      clientName: "Sarah Chen",
      clientEmail: "sarah@example.com",
      startsAt: new Date("2026-12-22T10:00:00Z"),
      endsAt: new Date("2026-12-22T10:30:00Z"),
      status: "confirmed",
    },
    {
      id: "2",
      clientName: "Mike Johnson",
      clientEmail: "mike@example.com",
      startsAt: new Date("2026-12-22T14:00:00Z"),
      endsAt: new Date("2026-12-22T14:30:00Z"),
      status: "confirmed",
    },
  ]);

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
          {bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">No upcoming bookings yet.</p>
              <Button variant="outline" size="sm" asChild>
                <a href="/dashboard/availability">Set your availability</a>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b: any) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-input bg-card"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      S
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{b.clientName}</p>
                      <p className="text-xs text-muted-foreground">{b.clientEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">{b.status}</Badge>
                    <span className="text-sm font-medium text-foreground">
                      {new Date(b.startsAt).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                      {new Date(b.startsAt).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-input bg-card p-6">
          <h2 className="text-lg font-semibold mb-4 text-foreground">Past appointments</h2>
          <div className="flex items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No past bookings yet.</p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
