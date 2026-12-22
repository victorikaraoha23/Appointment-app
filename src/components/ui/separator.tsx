"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SeparatorProps
  extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
  className?: string;
}

export const Separator = React.forwardRef<
  HTMLHRElement,
  SeparatorProps
>(({ className, orientation = "horizontal", decorative = false, ...props }, ref) => (
  <hr
    ref={ref}
    role={decorative ? "none" : undefined}
    aria-orientation={orientation}
    className={cn(
      "border-0 border-border flex items-center",
      orientation === "horizontal"
        ? "h-[1px] w-full"
        : "w-[1px] h-full",
      className
    )}
    aria-hidden={decorative ? true : undefined}
    {...props}
  />
));
Separator.displayName = "Separator";
