"use client";

import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export type PlaneButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type PlaneButtonSize = "xs" | "sm" | "md" | "lg";

export interface PlaneButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PlaneButtonVariant;
  size?: PlaneButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const PlaneButton = forwardRef<HTMLButtonElement, PlaneButtonProps>(
  (
    {
      children,
      variant = "secondary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    // 8-State styling: default, hover, focus-visible, active, disabled, loading
    const variantStyles: Record<PlaneButtonVariant, string> = {
      primary:
        "bg-[#0891b2] text-white font-bold hover:bg-[#0e7490] active:bg-[#155e75] shadow-xs border border-[#0891b2] focus-visible:ring-2 focus-visible:ring-[#0891b2] focus-visible:ring-offset-1 focus-visible:ring-offset-white",
      secondary:
        "bg-white text-slate-800 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 border border-slate-300 hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-[#0891b2] focus-visible:ring-offset-1 focus-visible:ring-offset-white",
      outline:
        "bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 border border-slate-300 hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-[#0891b2]",
      ghost:
        "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 border border-transparent focus-visible:ring-2 focus-visible:ring-[#0891b2]",
      danger:
        "bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800 active:bg-rose-200 border border-rose-200 focus-visible:ring-2 focus-visible:ring-rose-500",
    };

    const sizeStyles: Record<PlaneButtonSize, string> = {
      xs: "px-2 py-1 text-[11px] gap-1 rounded-[4px] min-h-[26px]",
      sm: "px-2.5 py-1.5 text-xs gap-1.5 rounded-[6px] min-h-[30px]",
      md: "px-3.5 py-2 text-xs font-semibold gap-2 rounded-[8px] min-h-[36px]",
      lg: "px-4.5 py-2.5 text-sm font-semibold gap-2.5 rounded-[8px] min-h-[42px]",
    };

    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={`inline-flex items-center justify-center font-medium transition-all duration-100 cursor-pointer select-none outline-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 size={size === "xs" ? 11 : size === "sm" ? 13 : 15} className="animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

PlaneButton.displayName = "PlaneButton";
