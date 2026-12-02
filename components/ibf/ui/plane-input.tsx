"use client";

import React, { forwardRef } from "react";

export interface PlaneInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
  helperText?: string;
}

export const PlaneInput = forwardRef<HTMLInputElement, PlaneInputProps>(
  (
    {
      leftIcon,
      rightIcon,
      error,
      helperText,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full flex flex-col gap-1 text-left">
        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3 text-slate-500 pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            disabled={disabled}
            className={`w-full bg-white text-slate-900 placeholder-slate-400 text-xs rounded-lg border transition-all outline-none py-2 ${
              leftIcon ? "pl-9" : "pl-3"
            } ${rightIcon ? "pr-9" : "pr-3"} ${
              error
                ? "border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/40"
                : "border-slate-300 hover:border-slate-400 focus:border-[#0891b2] focus:ring-1 focus:ring-[#0891b2]/40"
            } disabled:opacity-50 disabled:bg-slate-100 disabled:cursor-not-allowed ${className}`}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3 text-slate-500 pointer-events-none flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-[11px] text-rose-400 font-medium pl-0.5">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-500 pl-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

PlaneInput.displayName = "PlaneInput";
