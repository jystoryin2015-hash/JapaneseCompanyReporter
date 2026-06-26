"use client";

import { motion } from "framer-motion";
import { Shield, Star, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatDate,
  getBlackCompanyRiskColor,
  getBlackCompanyRiskLabel,
  renderStars,
} from "@/lib/utils";
import type { CompanyReport } from "@/types/company";

interface ScoreCardProps {
  report: CompanyReport;
}

export function ScoreCard({ report }: ScoreCardProps) {
  const scorePercentage = report.score;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="hover:scale-[1.02]">
        <CardContent className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Company Name
          </p>
          <p className="mt-2 text-lg font-semibold">{report.companyName}</p>
          <p className="text-sm text-muted-foreground">{report.companyNameJa}</p>
        </CardContent>
      </Card>

      <Card className="hover:scale-[1.02]">
        <CardContent className="p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            생성일
          </p>
          <p className="mt-2 text-lg font-semibold">{formatDate(report.generatedAt)}</p>
        </CardContent>
      </Card>

      <Card className="hover:scale-[1.02] sm:col-span-2 lg:col-span-1">
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              추천도 Score
            </p>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="text-4xl font-bold tabular-nums"
            >
              {report.score}
            </motion.span>
            <span className="mb-1 text-muted-foreground">/ 100</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${scorePercentage}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full bg-foreground"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="hover:scale-[1.02]">
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              외국인 친화도
            </p>
          </div>
          <p className="mt-2 text-2xl tracking-widest text-amber-500">
            {renderStars(report.foreignerFriendliness)}
          </p>
        </CardContent>
      </Card>

      <Card className="hover:scale-[1.02]">
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              블랙기업 위험
            </p>
          </div>
          <span
            className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-medium ${getBlackCompanyRiskColor(report.blackCompanyRisk)}`}
          >
            {getBlackCompanyRiskLabel(report.blackCompanyRisk)}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
