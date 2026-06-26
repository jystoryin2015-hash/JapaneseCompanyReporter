"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import type { AgentStatus } from "@/types/company";
import { cn } from "@/lib/utils";

interface LoadingAgentProps {
  label: string;
  status: AgentStatus;
  index: number;
}

const statusConfig: Record<
  AgentStatus,
  { text: string; icon: typeof Check; className: string }
> = {
  completed: {
    text: "Completed",
    icon: Check,
    className: "text-emerald-600 dark:text-emerald-400",
  },
  running: {
    text: "Running...",
    icon: Loader2,
    className: "text-blue-600 dark:text-blue-400",
  },
  waiting: {
    text: "Waiting...",
    icon: Loader2,
    className: "text-muted-foreground",
  },
};

export function LoadingAgent({ label, status, index }: LoadingAgentProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.15 }}
      className={cn(
        "flex items-center justify-between rounded-xl border border-border/60 bg-card px-5 py-4",
        status === "running" && "animate-pulse border-blue-200 dark:border-blue-900",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            status === "completed" && "bg-emerald-50 dark:bg-emerald-950/30",
            status === "running" && "bg-blue-50 dark:bg-blue-950/30",
            status === "waiting" && "bg-muted",
          )}
        >
          <Icon
            className={cn(
              "h-4 w-4",
              config.className,
              status === "running" && "animate-spin",
              status === "waiting" && "opacity-40",
            )}
          />
        </div>
        <span className="font-medium">{label}</span>
      </div>
      <span className={cn("text-sm", config.className)}>{config.text}</span>
    </motion.div>
  );
}
