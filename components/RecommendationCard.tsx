"use client";

import { CheckCircle2, Sparkles, Target, XCircle } from "lucide-react";
import type { RecommendationData } from "@/types/company";

interface RecommendationCardProps {
  recommendation: RecommendationData;
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/60 bg-muted/30 p-5">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <h4 className="font-semibold">AI 의견</h4>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{recommendation.aiOpinion}</p>
      </div>

      <div
        className={`flex items-center gap-3 rounded-xl border p-5 ${
          recommendation.recommended
            ? "border-emerald-200/60 bg-emerald-50/50 dark:border-emerald-900/40 dark:bg-emerald-950/20"
            : "border-red-200/60 bg-red-50/50 dark:border-red-900/40 dark:bg-red-950/20"
        }`}
      >
        {recommendation.recommended ? (
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
        )}
        <div>
          <p className="text-sm text-muted-foreground">추천 여부</p>
          <p className="font-semibold">
            {recommendation.recommended ? "지원을 추천합니다" : "신중한 검토가 필요합니다"}
          </p>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <Target className="h-4 w-4 text-muted-foreground" />
          <h4 className="font-semibold">지원 전략</h4>
        </div>
        <ol className="space-y-3">
          {recommendation.strategy.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-medium text-background">
                {index + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
