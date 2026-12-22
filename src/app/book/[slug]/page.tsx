"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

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
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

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
      toast({
        title: "Booking confirmed!",
        description:
          "A confirmation email has been sent to " + formData.clientEmail,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Booking failed",
        description: err instanceof Error ? err.message : "Request failed",
        variant: "destructive",
      });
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
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              asChild
              onClick={() => {
                setSuccess(false);
                setFormData({ clientName: "", clientEmail: "", startsAt: "" });
              }}
            >
              Book another
            </Button>
            <Button variant="outline" asChild>
              <a href="/dashboard">Go to dashboard</a>
            </Button>
          </div>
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

          <form onSubmit={handleSubmit} className="space-y-5">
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
                  setFormData({ ...formData, startsAt: e.target.value })
                }
                required
              />
              <p className="text-xs text-muted-foreground">
                Appointments are 30 minutes by default.
              </p>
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
          </form>
        </div>
      </div>
    </div>
  );
}
