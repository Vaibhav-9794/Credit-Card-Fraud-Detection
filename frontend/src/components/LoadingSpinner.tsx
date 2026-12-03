"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

export function LoadingSpinner({
  label = "Processing simulated analysis...",
  size = "md",
}: {
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-14 w-14" : "h-10 w-10";
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
      <div className="relative flex items-center justify-center">
        <div
          className={`${dim} animate-spin rounded-full border-2 border-violet-500/25 border-t-sky-400 border-r-violet-400`}
        />
        {size === "lg" && <ShieldCheck className="absolute h-6 w-6 text-sky-300 animate-pulse" />}
      </div>
      {label && <p className="text-xs font-medium text-slate-300">{label}</p>}
    </div>
  );
}
