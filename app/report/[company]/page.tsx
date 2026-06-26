"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Briefcase, Building2, Globe, MapPin, Users } from "lucide-react";
import { CultureCard } from "@/components/CultureCard";
import { DownloadButton } from "@/components/DownloadButton";
import { FinanceChart } from "@/components/FinanceChart";
import { NewsCard } from "@/components/NewsCard";
import { RecommendationCard } from "@/components/RecommendationCard";
import { ReportCard } from "@/components/ReportCard";
import { ScoreCard } from "@/components/ScoreCard";
import { Sidebar } from "@/components/Sidebar";
import { SwotCard } from "@/components/SwotCard";
import { Button } from "@/components/ui/button";
import { useCompanyReport } from "@/hooks/useCompanyReport";
import type { ReportSection } from "@/types/company";

export default function ReportPage() {
  const params = useParams<{ company: string }>();
  const company = params.company;
  const { data: report, isLoading, isError } = useCompanyReport(company);
  const [activeSection, setActiveSection] = useState<ReportSection>("executive-summary");

  const handleSectionClick = useCallback((section: ReportSection) => {
    setActiveSection(section);
    const element = document.getElementById(section);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as ReportSection);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    const sections = document.querySelectorAll("section[id]");
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [report]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold">보고서를 찾을 수 없습니다</h1>
        <p className="mt-2 text-muted-foreground">
          해당 기업의 데이터가 없습니다. Sony, Mercari, Rakuten, LINE Yahoo를 검색해보세요.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            홈으로 돌아가기
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2 -ml-2 gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              새 검색
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{report.companyName}</h1>
          <p className="text-muted-foreground">{report.companyNameJa}</p>
        </div>
        <DownloadButton report={report} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <Sidebar activeSection={activeSection} onSectionClick={handleSectionClick} />
          </div>
        </aside>

        <div className="space-y-8">
          <ReportCard id="executive-summary" title="Executive Summary">
            <ScoreCard report={report} />
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {report.executiveSummary}
            </p>
          </ReportCard>

          <ReportCard id="company" title="Company" delay={0.05}>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Building2, label: "설립", value: report.company.founded },
                { icon: MapPin, label: "본사", value: report.company.headquarters },
                { icon: Users, label: "직원 수", value: report.company.employees },
                { icon: Briefcase, label: "산업", value: report.company.industry },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-4"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {report.company.description}
            </p>
            <a
              href={report.company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:underline"
            >
              <Globe className="h-4 w-4" />
              {report.company.website}
            </a>
          </ReportCard>

          <ReportCard id="finance" title="Finance" delay={0.1}>
            <FinanceChart finance={report.finance} />
          </ReportCard>

          <ReportCard id="culture" title="Culture" delay={0.15}>
            <CultureCard culture={report.culture} />
          </ReportCard>

          <ReportCard id="hiring" title="Hiring" delay={0.2}>
            <div className="space-y-6">
              <div>
                <h4 className="mb-3 font-semibold">기술스택</h4>
                <div className="flex flex-wrap gap-2">
                  {report.hiring.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-semibold">복지</h4>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {report.hiring.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">외국인 채용 여부</p>
                  <p className="mt-1 font-semibold">
                    {report.hiring.foreignHiring ? "✓ 채용 중" : "✗ 제한적"}
                  </p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                  <p className="text-xs text-muted-foreground">평균 연봉</p>
                  <p className="mt-1 font-semibold">{report.hiring.averageSalary}</p>
                </div>
              </div>
            </div>
          </ReportCard>

          <ReportCard id="news" title="News" delay={0.25}>
            <NewsCard news={report.news} />
          </ReportCard>

          <ReportCard id="swot" title="SWOT" delay={0.3}>
            <SwotCard swot={report.swot} />
          </ReportCard>

          <ReportCard id="recommendation" title="Recommendation" delay={0.35}>
            <RecommendationCard recommendation={report.recommendation} />
          </ReportCard>
        </div>
      </div>
    </motion.div>
  );
}
