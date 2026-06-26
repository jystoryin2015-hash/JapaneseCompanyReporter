"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCompanyReport } from "@/lib/companies";

export function useCompanyReport(slug: string, enabled = true) {
  return useQuery({
    queryKey: ["company-report", slug],
    queryFn: () => fetchCompanyReport(slug),
    enabled: enabled && Boolean(slug),
  });
}
