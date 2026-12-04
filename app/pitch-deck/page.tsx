import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PortfolioBuilder } from "@/components/ibf/portfolio/portfolio-builder";

export default function PitchDeckBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center bg-slate-50">
          <Loader2 className="animate-spin text-cyan-600" />
        </div>
      }
    >
      <PortfolioBuilder initialMode="pitch-deck" />
    </Suspense>
  );
}
