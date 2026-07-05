"use client";

import { motion } from "framer-motion";

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}

export function BarChart({ data, height = 180 }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {data.map((d, i) => {
        const h = (d.value / max) * 100;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ delay: i * 0.1, duration: 0.6, ease: "easeOut" }}
              className="w-full rounded-lg relative group"
              style={{
                background: d.color || `linear-gradient(180deg, #3B82F6, #60A5FA)`,
                minHeight: 4,
              }}
            >
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-light text-foreground text-xs px-2 py-1 rounded-lg whitespace-nowrap">
                {d.value}%
              </div>
            </motion.div>
            <span className="text-[10px] text-text-muted text-center leading-tight mt-1">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

interface DoughnutChartProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export function DoughnutChart({
  value,
  size = 120,
  strokeWidth = 10,
  color = "#3B82F6",
  label,
}: DoughnutChartProps) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold">{Math.round(value)}%</span>
      </div>
      {label && <span className="absolute -bottom-5 text-[10px] text-text-muted whitespace-nowrap">{label}</span>}
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  color?: string;
  size?: "sm" | "md";
}

export function ProgressBar({ value, max = 100, label, color = "#3B82F6", size = "md" }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  const h = size === "sm" ? "h-1.5" : "h-2.5";
  return (
    <div className="space-y-1">
      {label && (
        <div className="flex justify-between text-xs">
          <span className="text-text-muted">{label}</span>
          <span className="font-medium">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`w-full ${h} rounded-full bg-white/5 overflow-hidden`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`${h} rounded-full`}
          style={{ background: `linear-gradient(90deg, ${color}, ${color}dd)` }}
        />
      </div>
    </div>
  );
}
