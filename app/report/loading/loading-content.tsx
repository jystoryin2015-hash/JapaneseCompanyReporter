"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { LoadingAgent } from "@/components/LoadingAgent";
import { ProgressBar } from "@/components/ProgressBar";
import { generateReport, getReportJobStatus, getVisibleStepStatus } from "@/lib/api";
import type { AgentStep } from "@/types/company";

const AGENTS: AgentStep[] = [
  { id: "company", name: "Company Agent", label: "Company Agent" },
  { id: "finance", name: "Finance Agent", label: "Finance Agent" },
  { id: "hiring", name: "Hiring Agent", label: "Hiring Agent" },
  { id: "news", name: "News Agent", label: "News Agent" },
];

const POLL_INTERVAL_MS = 800;

export default function LoadingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const company = searchParams.get("company") ?? "sony";

  const [progress, setProgress] = useState(0);
  const [stepStatuses, setStepStatuses] = useState<Record<string, "waiting" | "running" | "completed">>({
    company: "waiting",
    finance: "waiting",
    hiring: "waiting",
    news: "waiting",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    async function startWorkflow() {
      try {
        const job = await generateReport(company);

        pollTimer = setInterval(async () => {
          if (cancelled) return;

          try {
            const status = await getReportJobStatus(job.thread_id);
            setProgress(status.progress);

            setStepStatuses({
              company: getVisibleStepStatus(status, "company"),
              finance: getVisibleStepStatus(status, "finance"),
              hiring: getVisibleStepStatus(status, "hiring"),
              news: getVisibleStepStatus(status, "news"),
            });

            if (status.status === "completed") {
              if (pollTimer) clearInterval(pollTimer);
              router.push(`/report/${status.slug}`);
            }

            if (status.status === "failed") {
              if (pollTimer) clearInterval(pollTimer);
              setError(status.error ?? "Report generation failed.");
            }
          } catch (pollError) {
            if (pollTimer) clearInterval(pollTimer);
            setError(pollError instanceof Error ? pollError.message : "Failed to poll report status.");
          }
        }, POLL_INTERVAL_MS);
      } catch (startError) {
        setError(startError instanceof Error ? startError.message : "Failed to start report workflow.");
      }
    }

    startWorkflow();

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [company, router]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg flex-col justify-center px-4 py-16 sm:px-6"
    >
      <div className="mb-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground text-background">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">AI 분석 진행 중</h1>
        <p className="mt-2 text-muted-foreground">
          <span className="font-medium text-foreground">{company}</span> 기업 데이터를
          수집하고 있습니다
        </p>
        {error ? (
          <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
      </div>

      <div className="space-y-3">
        {AGENTS.map((agent, index) => (
          <LoadingAgent
            key={agent.id}
            label={agent.label}
            status={stepStatuses[agent.id] ?? "waiting"}
            index={index}
          />
        ))}
      </div>

      <div className="mt-8">
        <ProgressBar value={progress} />
      </div>
    </motion.div>
  );
}
