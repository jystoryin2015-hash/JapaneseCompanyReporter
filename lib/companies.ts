import companyData from "@/mock/company.json";
import { fetchReportFromApi } from "@/lib/api";
import type { CompanyReport } from "@/types/company";
import { slugifyCompany } from "@/lib/utils";

const reports = companyData as Record<string, CompanyReport>;

export function getCompanyReport(slug: string): CompanyReport | null {
  const normalized = slugifyCompany(slug);
  return reports[normalized] ?? null;
}

export function getAllCompanySlugs(): string[] {
  return Object.keys(reports);
}

export function getExampleCompanies(): string[] {
  return ["Sony", "Mercari", "Rakuten", "LINE Yahoo"];
}

export async function fetchCompanyReport(slug: string): Promise<CompanyReport> {
  const normalized = slugifyCompany(slug);

  try {
    return await fetchReportFromApi(normalized);
  } catch {
    const report = getCompanyReport(normalized);
    if (!report) {
      throw new Error(`Company report not found: ${slug}`);
    }
    return report;
  }
}

export function reportToMarkdown(report: CompanyReport): string {
  return `# ${report.companyName}

> 생성일: ${report.generatedAt} | 점수: ${report.score}/100

## Executive Summary
${report.executiveSummary}

## Company
- 설립: ${report.company.founded}
- 본사: ${report.company.headquarters}
- 직원 수: ${report.company.employees}
- 산업: ${report.company.industry}

${report.company.description}

## Finance
${report.finance.summary}

## Culture
${report.culture.aiSummary}

## Recommendation
${report.recommendation.aiOpinion}
`;
}

export function reportToJson(report: CompanyReport): string {
  return JSON.stringify(report, null, 2);
}
