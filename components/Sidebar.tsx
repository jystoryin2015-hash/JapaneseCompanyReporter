"use client";

import { cn } from "@/lib/utils";
import type { ReportSection } from "@/types/company";

const sections: { id: ReportSection; label: string }[] = [
  { id: "executive-summary", label: "Executive Summary" },
  { id: "company", label: "Company" },
  { id: "finance", label: "Finance" },
  { id: "culture", label: "Culture" },
  { id: "hiring", label: "Hiring" },
  { id: "news", label: "News" },
  { id: "swot", label: "SWOT" },
  { id: "recommendation", label: "Recommendation" },
];

interface SidebarProps {
  activeSection: ReportSection;
  onSectionClick: (section: ReportSection) => void;
}

export function Sidebar({ activeSection, onSectionClick }: SidebarProps) {
  return (
    <nav aria-label="보고서 목차" className="space-y-1">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        목차
      </p>
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => onSectionClick(section.id)}
          className={cn(
            "w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all duration-200",
            activeSection === section.id
              ? "bg-foreground text-background shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {section.label}
        </button>
      ))}
    </nav>
  );
}

export { sections };
