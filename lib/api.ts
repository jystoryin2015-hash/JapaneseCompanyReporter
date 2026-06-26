import type { AgentStatus, CompanyReport } from "@/types/company";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export interface ReportJobStatus {
  thread_id: string;
  slug: string;
  company_name: string;
  status: "pending" | "running" | "completed" | "failed";
  progress: number;
  current_step: string | null;
  steps: Array<{
    id: string;
    label: string;
    status: AgentStatus | "failed";
  }>;
  error?: string | null;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function generateReport(companyName: string): Promise<{
  thread_id: string;
  slug: string;
  company_name: string;
  status: string;
}> {
  const response = await fetch(`${API_BASE}/reports/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company_name: companyName }),
  });
  return parseResponse(response);
}

export async function getReportJobStatus(threadId: string): Promise<ReportJobStatus> {
  const response = await fetch(`${API_BASE}/reports/jobs/${threadId}`, {
    cache: "no-store",
  });
  return parseResponse(response);
}

export async function fetchReportFromApi(slug: string): Promise<CompanyReport> {
  const response = await fetch(`${API_BASE}/reports/${slug}`, {
    cache: "no-store",
  });
  return parseResponse(response);
}

export function getVisibleStepStatus(
  job: ReportJobStatus,
  stepId: string,
): AgentStatus {
  const step = job.steps.find((item) => item.id === stepId);
  if (!step) return "waiting";
  if (step.status === "failed") return "waiting";
  return step.status;
}
