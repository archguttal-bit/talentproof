"use client";

import { cn } from "@/lib/utils";

interface GlowingBorderProps {
  children: React.ReactNode;
  className?: string;
  color?: "primary" | "secondary" | "accent";
  animate?: boolean;
}

export default function GlowingBorder({
  children,
  className,
  color = "primary",
  animate = true,
}: GlowingBorderProps) {
  const colors = {
    primary: "from-primary via-primary-light to-secondary",
    secondary: "from-secondary via-cyan-300 to-primary-light",
    accent: "from-accent via-amber-400 to-primary-light",
  };

  return (
    <div className={cn("relative group", className)}>
      <div
        className={cn(
          "absolute -inset-[1px] rounded-2xl bg-gradient-to-r opacity-75 blur-sm transition-all duration-500",
          colors[color],
          animate && "group-hover:opacity-100 group-hover:blur-md"
        )}
      />
      <div
        className={cn(
          "absolute -inset-[1px] rounded-2xl bg-gradient-to-r opacity-50",
          colors[color]
        )}
      />
      <div className="relative rounded-2xl bg-surface">{children}</div>
    </div>
  );
}
