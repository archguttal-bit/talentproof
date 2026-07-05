"use client";

import { cn } from "@/lib/utils";

interface AnimatedGradientProps {
  className?: string;
  children?: React.ReactNode;
}

export default function AnimatedGradient({ className, children }: AnimatedGradientProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        className="absolute inset-0 opacity-30 animate-gradient-rotate"
        style={{
          background:
            "linear-gradient(135deg, #3B82F6, #60A5FA, #22D3EE, #3B82F6, #60A5FA)",
          backgroundSize: "400% 400%",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
