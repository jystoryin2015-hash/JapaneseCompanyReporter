export interface FinanceDataPoint {
  year: string;
  revenue: number;
  operatingProfit: number;
}

export interface CultureData {
  positive: string[];
  negative: string[];
  aiSummary: string;
}

export interface HiringData {
  techStack: string[];
  benefits: string[];
  foreignHiring: boolean;
  averageSalary: string;
}

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  summary: string;
}

export interface SwotData {
  strength: string[];
  weakness: string[];
  opportunity: string[];
  threat: string[];
}

export interface RecommendationData {
  aiOpinion: string;
  recommended: boolean;
  strategy: string[];
}

export interface CompanyReport {
  slug: string;
  companyName: string;
  companyNameJa: string;
  generatedAt: string;
  score: number;
  foreignerFriendliness: number;
  blackCompanyRisk: "low" | "medium" | "high";
  executiveSummary: string;
  company: {
    founded: string;
    headquarters: string;
    employees: string;
    industry: string;
    description: string;
    website: string;
  };
  finance: {
    currency: string;
    data: FinanceDataPoint[];
    summary: string;
  };
  culture: CultureData;
  hiring: HiringData;
  news: NewsItem[];
  swot: SwotData;
  recommendation: RecommendationData;
}

export type ReportSection =
  | "executive-summary"
  | "company"
  | "finance"
  | "culture"
  | "hiring"
  | "news"
  | "swot"
  | "recommendation";

export interface AgentStep {
  id: string;
  name: string;
  label: string;
}

export type AgentStatus = "waiting" | "running" | "completed";
