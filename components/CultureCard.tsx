"use client";

import { Minus, Plus, Sparkles } from "lucide-react";
import type { CultureData } from "@/types/company";

interface CultureCardProps {
  culture: CultureData;
}

export function CultureCard({ culture }: CultureCardProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/60 bg-emerald-50/50 p-5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <div className="mb-3 flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="font-semibold text-emerald-700 dark:text-emerald-400">Positive</h4>
          </div>
          <ul className="space-y-2">
            {culture.positive.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-red-200/60 bg-red-50/50 p-5 dark:border-red-900/40 dark:bg-red-950/20">
          <div className="mb-3 flex items-center gap-2">
            <Minus className="h-4 w-4 text-red-600 dark:text-red-400" />
            <h4 className="font-semibold text-red-700 dark:text-red-400">Negative</h4>
          </div>
          <ul className="space-y-2">
            {culture.negative.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-muted/30 p-5">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <h4 className="font-semibold">AI Summary</h4>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{culture.aiSummary}</p>
      </div>
    </div>
  );
}
