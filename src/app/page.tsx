"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LandingPage() {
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
            Simple Scheduling
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-foreground">
            Appointment booking made simple
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Set your availability, share your booking link, and let clients book
            appointments automatically. Confirmations sent by email.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="w-full sm:w-auto">
              Get started free
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/dashboard">View demo</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-foreground">Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to run your appointment business.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-input bg-card p-6 hover:border-primary/50 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                📅
              </div>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Availability</h3>
              <p className="text-sm text-muted-foreground">
                Set your working hours once. Clients see only your open slots.
              </p>
            </div>
            <div className="rounded-xl border border-input bg-card p-6 hover:border-primary/50 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                📧
              </div>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Email confirmations</h3>
              <p className="text-sm text-muted-foreground">
                Automatic confirmation emails sent to clients on every booking.
              </p>
            </div>
            <div className="rounded-xl border border-input bg-card p-6 hover:border-primary/50 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                💳
              </div>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Simple pricing</h3>
              <p className="text-sm text-muted-foreground">
                $19/month per business. No hidden fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <div className="max-w-7xl mx-auto">
          <div className="bg-card rounded-xl border border-input p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4 md:mb-0">
                🚀
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Ready to get started?</h3>
                <p className="text-muted-foreground mb-6">Create your free account and start accepting bookings today.</p>
                <Button size="lg" className="w-full md:w-auto">
                  Create free account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background py-12 px-6 text-center">
        <p className="text-sm text-muted-foreground">Appointly. Simple appointment booking.</p>
      </footer>
    </div>
  );
}
