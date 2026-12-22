"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Plan {
  id: string;
  name: string;
  price: number;
  popular?: boolean;
  features: string[];
  buttonText: string;
  variant: "default" | "outline";
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    features: ["1 workspace", "10 bookings/month", "Email confirmations"],
    buttonText: "Get started",
    variant: "outline",
  },
  {
    id: "pro",
    name: "Pro",
    price: 19,
    popular: true,
    features: [
      "1 workspace",
      "Unlimited bookings",
      "Email confirmations",
      "Custom domain",
      "Priority support",
    ],
    buttonText: "Start Pro trial",
    variant: "default",
  },
  {
    id: "team",
    name: "Team",
    price: 49,
    features: [
      "5 workspaces",
      "Unlimited bookings",
      "Email confirmations",
      "Custom domain",
      "Team seats",
      "Priority support",
    ],
    buttonText: "Contact sales",
    variant: "outline",
  },
];

export default function PricingPage() {
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const initiateCheckout = async (plan: string) => {
    setCheckoutLoading(plan);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/flutterwave/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "Failed to start checkout");
      }

      if (!data.paymentRequired) {
        // Free plan — go straight to dashboard
        window.location.href = "/dashboard";
        return;
      }

      if (data.paymentLink) {
        window.location.href = data.paymentLink;
      } else {
        throw new Error("No payment link returned");
      }
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed");
      setCheckoutLoading(null);
    }
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-primary font-bold text-xl">A</span>
            <span className="font-bold text-xl tracking-tight">Appointly</span>
          </Link>
          <div className="hidden sm:flex items-center gap-6">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sign in
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">Sign in</Button>
            <Button asChild>
              <Link href="/dashboard">Start free</Link>
            </Button>
          </div>
        </div>
      </nav>

      <section className="px-6 py-24 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
            Simple Pricing
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-foreground">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            One plan for growing service businesses. Cancel anytime.
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`
                  relative rounded-2xl border p-8 flex flex-col ${
                    plan.popular ? "border-primary bg-primary/5" : "border-input bg-background"
                  }
                `}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">
                    Most popular
                  </div>
                )}
                <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                <p className="text-lg font-bold text-foreground mb-2">${plan.price}</p>
                <p className="text-sm text-muted-foreground mb-6">/month</p>
                <ul className="space-y-3 text-sm text-muted-foreground mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-emerald-500">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.variant}
                  disabled={checkoutLoading === plan.id}
                  onClick={() => initiateCheckout(plan.id)}
                >
                  {checkoutLoading === plan.id ? "Processing…" : plan.buttonText}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {checkoutError && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-rose-500/90 text-white px-6 py-3 rounded-lg shadow-lg">
          {checkoutError}
          <button
            onClick={() => setCheckoutError(null)}
            className="ml-4 text-rose-100 hover:text-white underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <footer className="border-t border-border bg-background py-12 px-6 text-center">
        <p className="text-sm text-muted-foreground">Appointly. Simple appointment booking.</p>
      </footer>
    </div>
  );
}
