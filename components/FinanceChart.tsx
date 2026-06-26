"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CompanyReport } from "@/types/company";

interface FinanceChartProps {
  finance: CompanyReport["finance"];
}

export function FinanceChart({ finance }: FinanceChartProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{finance.summary}</p>
      <div className="h-[320px] w-full" aria-label="매출 및 영업이익 차트">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={finance.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              className="text-muted-foreground"
            />
            <YAxis
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${(v / 10000).toFixed(0)}조`}
              className="text-muted-foreground"
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))",
              }}
              formatter={(value, name) => {
                const num = typeof value === "number" ? value : Number(value ?? 0);
                const label = name === "revenue" ? "Revenue" : "Operating Profit";
                return [`${num.toLocaleString()} ${finance.currency}`, label];
              }}
            />
            <Legend
              formatter={(value) => (value === "revenue" ? "Revenue" : "Operating Profit")}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--foreground))"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="operatingProfit"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted-foreground">단위: {finance.currency}</p>
    </div>
  );
}
