"use client";

import { AlertTriangle, Lightbulb, ShieldAlert, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { SwotData } from "@/types/company";

interface SwotCardProps {
  swot: SwotData;
}

const swotConfig = [
  {
    key: "strength" as const,
    label: "Strength",
    icon: TrendingUp,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40",
  },
  {
    key: "weakness" as const,
    label: "Weakness",
    icon: ShieldAlert,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/20 border-amber-200/60 dark:border-amber-900/40",
  },
  {
    key: "opportunity" as const,
    label: "Opportunity",
    icon: Lightbulb,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-900/40",
  },
  {
    key: "threat" as const,
    label: "Threat",
    icon: AlertTriangle,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/20 border-red-200/60 dark:border-red-900/40",
  },
];

export function SwotCard({ swot }: SwotCardProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {swotConfig.map(({ key, label, icon: Icon, color, bg }) => (
        <Card key={key} className={`border ${bg} hover:scale-[1.02]`}>
          <CardContent className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Icon className={`h-4 w-4 ${color}`} />
              <h4 className={`font-semibold ${color}`}>{label}</h4>
            </div>
            <ul className="space-y-2">
              {swot[key].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-40" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
