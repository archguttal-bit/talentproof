"use client";

import { cn } from "@/lib/utils";
import { forwardRef, useState } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, type, ...props }, ref) => {
    const [focused, setFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-text-muted">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              setHasValue(!!e.target.value);
              props.onBlur?.(e);
            }}
            onChange={(e) => {
              setHasValue(!!e.target.value);
              props.onChange?.(e);
            }}
            className={cn(
              "w-full rounded-xl border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-text-muted/50",
              "transition-all duration-300",
              "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50",
              icon && "pl-10",
              error
                ? "border-danger/50 focus:ring-danger/30 focus:border-danger"
                : "border-border hover:border-border/80",
              className
            )}
            {...props}
          />
          <div
            className={cn(
              "absolute bottom-0 left-4 h-0.5 bg-gradient-to-r from-primary to-secondary transition-all duration-300 rounded-full",
              focused ? "w-1/2 opacity-100" : "w-0 opacity-0"
            )}
          />
        </div>
        {error && (
          <p className="text-xs text-danger mt-1">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
