"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BookingFormData {
  clientName: string;
  clientEmail: string;
  startsAt: string;
}

export default function BookingPage({
  params,
}: {
  params: { slug: string };
}) {
  const [formData, setFormData] = useState<BookingFormData>({
    clientName: "",
    clientEmail: "",
    startsAt: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId: params.slug,
          clientName: formData.clientName,
          clientEmail: formData.clientEmail,
          startsAt: formData.startsAt,
          endsAt: new Date(
            new Date(formData.startsAt).getTime() + 30 * 60 * 1000
          ).toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Request failed");

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-4">
            ✅
          </div>
          <h2 className="text-2xl font-bold text-foreground">
            Booking confirmed!
          </h2>
          <p className="text-muted-foreground mt-2">
            A confirmation email has been sent to {formData.clientEmail}.
          </p>
          <Button asChild onClick={() => window.location.reload()}>
            Book another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground px-4">
      <div className="w-full max-w-md">
        <div className="rounded-xl border border-input bg-card p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">
              Book an appointment
            </h1>
            <p className="text-sm text-muted-foreground">
              Select your details and confirm your booking.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Your name</Label>
              <Input
                id="clientName"
                placeholder="John Doe"
                value={formData.clientName}
                onChange={(e) =>
                  setFormData({ ...formData, clientName: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientEmail">Your email</Label>
              <Input
                id="clientEmail"
                type="email"
                placeholder="john@example.com"
                value={formData.clientEmail}
                onChange={(e) =>
                  setFormData({ ...formData, clientEmail: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startsAt">Date and time</Label>
              <Input
                id="startsAt"
                type="datetime-local"
                value={formData.startsAt}
                onChange={(e) =>
                  setFormData({ ...formData, startsAt: e.target.value })}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={
                loading ||
                !formData.clientName ||
                !formData.clientEmail ||
                !formData.startsAt
              }
            >
              {loading ? "Booking…" : "Book appointment"}
            </Button>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
