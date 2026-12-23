"use client";

import { useEffect, useState } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isRecovered, setIsRecovered] = useState(false);

  useEffect(() => {
    // Log error securely without exposing details to user
    console.error("Application error:", error.message);
  }, [error.message]);

  if (isRecovered) {
    return null;
  }

  return (
    <html>
      <head>
        <title>Something went wrong</title>
      </head>
      <body className="bg-background text-foreground">
        <div className="flex min-h-screen flex-col items-center justify-center p-6">
          <div className="rounded-xl border border-input bg-card p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 mx-auto mb-4">
              ⚠️
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              An unexpected error occurred. Please try again.
            </p>
            <button
              onClick={() => {
                reset();
                setIsRecovered(true);
              }}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
