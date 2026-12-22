import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PricingPage() {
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
            <div
              className={cn(
                "rounded-2xl border p-8 flex flex-col",
                "border-input bg-background"
              )}
            >
              <h3 className="text-lg font-bold text-foreground">Free</h3>
              <p className="text-lg font-bold text-foreground mb-2">$0</p>
              <p className="text-sm text-muted-foreground mb-6">/month</p>
              <ul className="space-y-3 text-sm text-muted-foreground mb-8">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  1 workspace
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  10 bookings/month
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Email confirmations
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-rose-500">✗</span>
                  Custom domain
                </li>
              </ul>
              <Button variant="outline" className="w-full">
                Get started
              </Button>
            </div>
            <div className="relative rounded-2xl border p-8 flex flex-col border-primary bg-primary/5">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">
                Most popular
              </div>
              <h3 className="text-lg font-bold text-foreground">Pro</h3>
              <p className="text-lg font-bold text-foreground mb-2">$19</p>
              <p className="text-sm text-muted-foreground mb-6">/month</p>
              <ul className="space-y-3 text-sm text-muted-foreground mb-8">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  1 workspace
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Unlimited bookings
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Email confirmations
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Custom domain
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Priority support
                </li>
              </ul>
              <Button className="w-full">Start Pro trial</Button>
            </div>
            <div className="rounded-2xl border p-8 flex flex-col border-input bg-background">
              <h3 className="text-lg font-bold text-foreground">Team</h3>
              <p className="text-lg font-bold text-foreground mb-2">$49</p>
              <p className="text-sm text-muted-foreground mb-6">/month</p>
              <ul className="space-y-3 text-sm text-muted-foreground mb-8">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  5 workspaces
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Unlimited bookings
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Email confirmations
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Custom domain
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Team seats
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-500">✓</span>
                  Priority support
                </li>
              </ul>
              <Button variant="outline" className="w-full">
                Contact sales
              </Button>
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
