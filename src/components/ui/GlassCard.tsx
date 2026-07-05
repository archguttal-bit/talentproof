"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: "primary" | "secondary" | "accent" | "success" | "none";
  hover?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function GlassCard({
  children,
  className,
  glow = "none",
  hover = true,
  onClick,
  style,
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={onClick}
        style={style}
        className={cn(
        "glass rounded-2xl p-6 transition-all duration-300",
        glow === "primary" && "glow-primary",
        glow === "secondary" && "glow-secondary",
        glow === "accent" && "glow-accent",
        glow === "success" && "glow-success",
        hover && "cursor-pointer hover:border-primary/30",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
