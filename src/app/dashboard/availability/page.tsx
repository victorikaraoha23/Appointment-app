"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface AvailabilitySlot {
  id: string;
  workspaceId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    dayOfWeek: "",
    startTime: "",
    endTime: "",
  });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchAvailability();
  }, []);

  async function fetchAvailability() {
    try {
      setLoading(true);
      const token = localStorage.getItem("appointly_token");
      const res = await fetch("/api/availability", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setAvailability(data.availabilities || []);
      } else if (res.status === 401) {
        setError("Not authenticated");
      } else {
        setError("Failed to load availability");
      }
    } catch {
      setError("Failed to load availability");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setError(null);

    try {
      const token = localStorage.getItem("appointly_token");
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dayOfWeek: parseInt(formData.dayOfWeek, 10),
          startTime: formData.startTime,
          endTime: formData.endTime,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAvailability([...availability, data.availability]);
        setFormData({ dayOfWeek: "", startTime: "", endTime: "" });
      } else {
        const err = await res.json();
        setError(err.error?.message || "Failed to add availability");
      }
    } catch {
      setError("Failed to add availability");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(id: string, isActive: boolean) {
    try {
      const token = localStorage.getItem("appointly_token");
      const res = await fetch(`/api/availability/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (res.ok) {
        setAvailability(
          availability.map((a) =>
            a.id === id ? { ...a, isActive: !isActive } : a
          )
        );
      } else {
        setError("Failed to update availability");
      }
    } catch {
      setError("Failed to update availability");
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this availability slot?")) return;

    try {
      const token = localStorage.getItem("appointly_token");
      const res = await fetch(`/api/availability/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setAvailability(availability.filter((a) => a.id !== id));
      } else {
        setError("Failed to delete availability");
      }
    } catch {
      setError("Failed to delete availability");
    }
  }

  return (
    <DashboardShell title="Availability">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Availability
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Set your working hours. Clients can only book during these times.
            </p>
          </div>
          <Button size="sm" onClick={() => window.location.href="/dashboard"}>
            ← Back to dashboard
          </Button>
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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DAYS.map((dayName, index) => {
            const slot = availability.find((a) => a.dayOfWeek === index);
            return (
              <div
                key={dayName}
                className="rounded-xl border border-input bg-card p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-foreground">{dayName}</span>
                  {slot ? (
                    <Badge variant={slot.isActive ? "default" : "secondary"}>
                      {slot.isActive ? "Active" : "Inactive"}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Not set</Badge>
                  )}
                </div>

                {slot ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Start</span>
                      <span className="text-foreground font-medium">
                        {slot.startTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">End</span>
                      <span className="text-foreground font-medium">
                        {slot.endTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggle(slot.id, slot.isActive)}
                      >
                        {slot.isActive ? "Disable" : "Enable"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(slot.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4">
                    <form onSubmit={handleAdd} className="space-y-2">
                      <input
                        type="hidden"
                        name="dayOfWeek"
                        value={String(index)}
                      />
                      <div className="space-y-2">
                        <Label htmlFor={`start-${index}`}>Start time</Label>
                        <Input
                          id={`start-${index}`}
                          type="time"
                          value={formData.startTime}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              startTime: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`end-${index}`}>End time</Label>
                        <Input
                          id={`end-${index}`}
                          type="time"
                          value={formData.endTime}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              endTime: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={adding}
                      >
                        {adding ? "Adding…" : "Add"}
                      </Button>
                    </form>
                  </div>
                )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-input bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            How it works
          </h3>
          <p className="text-sm text-muted-foreground">
            Set your working hours for each day of the week. Clients will only
            be able to book appointments during these times. Days without
            availability set will not appear as bookable.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
