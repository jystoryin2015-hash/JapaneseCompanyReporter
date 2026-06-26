"use client";

import { Calendar, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { NewsItem } from "@/types/company";

interface NewsCardProps {
  news: NewsItem[];
}

export function NewsCard({ news }: NewsCardProps) {
  return (
    <div className="space-y-4">
      {news.map((item, index) => (
        <Card key={item.id} className="hover:scale-[1.01]" style={{ animationDelay: `${index * 0.1}s` }}>
          <CardContent className="p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={item.date}>{formatDate(item.date)}</time>
            </div>
            <h4 className="mb-2 font-semibold leading-snug">{item.title}</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              aria-label={`${item.title} 기사 더보기`}
            >
              <ExternalLink className="h-3 w-3" />
              자세히 보기
            </button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
