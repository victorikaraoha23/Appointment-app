"use client";

import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function AvailabilityPage() {
  return (
    <DashboardShell title="Availability">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Availability</h1>
            <p className="text-sm text-muted-foreground">
              Set your working hours. Clients can only book during these times.
            </p>
          </div>
          <Button>Add availability</Button>
        </div>

        <div className="space-y-3">
          {[
            { day: "Monday", start: "09:00", end: "17:00", active: true },
            { day: "Tuesday", start: "09:00", end: "17:00", active: true },
            { day: "Wednesday", start: "09:00", end: "17:00", active: true },
            { day: "Thursday", start: "09:00", end: "17:00", active: true },
            { day: "Friday", start: "09:00", end: "15:00", active: true },
          ].map((day) => (
            <div
              key={day.day}
              className="flex items-center justify-between p-4 rounded-lg border border-input bg-card"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">{day.day}</span>
                <Badge variant={day.active ? "default" : "secondary"}>
                  {day.active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {day.start} – {day.end}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
