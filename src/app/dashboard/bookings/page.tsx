"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Booking {
  id: string;
  workspaceId: string;
  clientName: string;
  clientEmail: string;
  startsAt: string;
  endsAt: string;
  status: string;
  createdAt: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    try {
      setLoading(true);
      const token = localStorage.getItem("appointly_token");
      const res = await fetch("/api/bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      } else if (res.status === 401) {
        setError("Not authenticated");
      } else {
        setError("Failed to load bookings");
      }
    } catch {
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }

  const upcoming = bookings.filter(
    (b) => new Date(b.startsAt) > new Date() && b.status === "confirmed"
  );
  const past = bookings.filter(
    (b) => new Date(b.startsAt) <= new Date() || b.status !== "confirmed"
  );

  return (
    <DashboardShell title="Bookings">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              All your upcoming and past appointments.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              asChild
              onClick={(e) => {
                e.preventDefault();
                window.location.href = "/dashboard/availability";
              }}
            >
              Set your availability
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-rose-500">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total bookings
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {bookings.length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                📅
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Upcoming
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {upcoming.length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald/10 flex items-center justify-center text-emerald-600">
                ⏰
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Completed
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {past.filter((b) => b.status === "confirmed").length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                ✅
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-input bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Cancelled
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {past.filter((b) => b.status === "cancelled").length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-rose/10 flex items-center justify-center text-rose-600">
                ❌
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-input bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              Upcoming appointments
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-8 h-8 rounded-full animate-pulse bg-muted" />
                <p className="text-xs text-muted-foreground">Loading bookings...</p>
              </div>
            </div>
          ) : upcoming.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No upcoming bookings yet.
              </p>
              <p className="text-sm text-muted-foreground">
                Share your booking link to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-input bg-card"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      S
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {b.clientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.clientEmail}
                      </p>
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

        <div className="rounded-xl border border-input bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              Past appointments
            </h2>
          </div>
          {past.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No past bookings yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {past.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-input bg-card opacity-80"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground">
                      S
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {b.clientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.clientEmail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{b.status}</Badge>
                    <span className="text-sm font-medium text-foreground">
                      {new Date(b.startsAt).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
