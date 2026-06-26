"use client";

import { Download, FileJson, FileText, FileType } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reportToJson, reportToMarkdown } from "@/lib/companies";
import type { CompanyReport } from "@/types/company";

interface DownloadButtonProps {
  report: CompanyReport;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function DownloadButton({ report }: DownloadButtonProps) {
  const baseName = report.slug;

  const handlePdf = () => {
    const content = reportToMarkdown(report);
    downloadFile(content, `${baseName}-report.txt`, "text/plain");
  };

  const handleMarkdown = () => {
    downloadFile(reportToMarkdown(report), `${baseName}-report.md`, "text/markdown");
  };

  const handleJson = () => {
    downloadFile(reportToJson(report), `${baseName}-report.json`, "application/json");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={handlePdf} className="gap-2">
        <FileType className="h-4 w-4" />
        Download PDF
      </Button>
      <Button variant="outline" size="sm" onClick={handleMarkdown} className="gap-2">
        <FileText className="h-4 w-4" />
        Download Markdown
      </Button>
      <Button variant="outline" size="sm" onClick={handleJson} className="gap-2">
        <FileJson className="h-4 w-4" />
        Download JSON
      </Button>
      <Button variant="secondary" size="sm" className="gap-2 sm:hidden">
        <Download className="h-4 w-4" />
        다운로드
      </Button>
    </div>
  );
}
