"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardHome() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchBookings() {
    try {
      const res = await fetch("/api/bookings", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("appointly_token")}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  const upcoming = bookings.filter((b) => new Date(b.startsAt) > new Date());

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
                <p className="text-2xl font-bold text-foreground">{bookings.length}</p>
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
                <p className="text-2xl font-bold text-foreground">{upcoming.length}</p>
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
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-8 h-8 rounded-full animate-pulse bg-muted" />
                <p className="text-xs text-muted-foreground">Loading bookings...</p>
              </div>
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
              <p className="text-sm text-muted-foreground">Share your booking link to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 5).map((b: any) => (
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
      </div>
    </DashboardShell>
  );
}
