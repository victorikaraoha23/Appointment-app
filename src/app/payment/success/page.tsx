"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PaymentSuccessPage() {
  const [plan, setPlan] = useState<string>("");
  const [txRef, setTxRef] = useState<string>("");
  const [status, setStatus] = useState<"checking" | "success" | "error">("checking");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setPlan(params.get("plan") || "free");
    setTxRef(params.get("tx_ref") || "");
    setStatus(txRef ? "success" : "error");
  }, []);

  const planNames: Record<string, string> = {
    free: "Free",
    pro: "Pro",
    team: "Team",
  };

  if (status === "checking") {
    return (
      <div className="bg-background text-foreground min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-sm text-muted-foreground">Processing payment...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="bg-background text-foreground min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mx-auto mb-4">
            ❌
          </div>
          <h2 className="text-2xl font-bold text-foreground">Payment failed</h2>
          <p className="text-muted-foreground mt-2">
            We couldn't process your payment. Please try again.
          </p>
          <div className="mt-6">
            <Link href="/pricing">
              <Button variant="outline">Back to pricing</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto mb-4">
          ✅
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          {plan === "free" ? "Workspace activated" : "Payment successful!"}
        </h2>
        <p className="text-muted-foreground mt-2">
          Your {planNames[plan]} plan is now active.
        </p>
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          {txRef && (
            <span className="text-xs text-muted-foreground">
              Transaction: {txRef}
            </span>
          )}
          <Link href="/dashboard">
            <Button>Go to dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
