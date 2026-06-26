import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugifyCompany(name: string): string {
  const normalized = name.trim().toLowerCase();

  const aliases: Record<string, string> = {
    sony: "sony",
    mercari: "mercari",
    rakuten: "rakuten",
    "line yahoo": "line-yahoo",
    "line-yahoo": "line-yahoo",
    ly: "line-yahoo",
    "ly corporation": "line-yahoo",
  };

  return aliases[normalized] ?? normalized.replace(/\s+/g, "-");
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getBlackCompanyRiskLabel(risk: "low" | "medium" | "high"): string {
  const labels = {
    low: "낮음",
    medium: "보통",
    high: "높음",
  };
  return labels[risk];
}

export function getBlackCompanyRiskColor(risk: "low" | "medium" | "high"): string {
  const colors = {
    low: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400",
    medium: "text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
    high: "text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400",
  };
  return colors[risk];
}

export function renderStars(count: number, max = 5): string {
  return "★".repeat(count) + "☆".repeat(max - count);
}
