"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState([
    { day: "Monday", start: "09:00", end: "17:00", active: true },
    { day: "Tuesday", start: "09:00", end: "17:00", active: true },
    { day: "Wednesday", start: "09:00", end: "17:00", active: true },
    { day: "Thursday", start: "09:00", end: "17:00", active: true },
    { day: "Friday", start: "09:00", end: "15:00", active: true },
  ]);
  const [loading, setLoading] = useState(false);
  const [newAvailability, setNewAvailability] = useState({
    dayOfWeek: "",
    startTime: "",
    endTime: "",
  });

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
  };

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
          <Button size="sm">Add availability</Button>
        </div>

        <div className="space-y-3">
          {availability.map((day) => (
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
                {day.start} &ndash; {day.end}
              </div>
            </div>
          ))}
          {availability.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground">No availability set yet.</p>
              <Button variant="outline" size="sm">Add your first availability</Button>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
