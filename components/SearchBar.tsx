"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getExampleCompanies } from "@/lib/companies";
import { slugifyCompany } from "@/lib/utils";

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const examples = getExampleCompanies();

  const handleSearch = (value?: string) => {
    const company = (value ?? query).trim();
    if (!company) return;

    const slug = slugifyCompany(company);
    router.push(`/report/loading?company=${encodeURIComponent(slug)}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="회사명을 입력하세요"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="h-14 pl-12 pr-4 text-base"
          aria-label="회사명 검색"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-muted-foreground">예시:</span>
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example);
              handleSearch(example);
            }}
            className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-all hover:scale-105 hover:border-foreground/20 hover:text-foreground"
          >
            {example}
          </button>
        ))}
      </div>

      <Button
        size="lg"
        className="mt-6 w-full gap-2 sm:w-auto sm:min-w-[200px]"
        onClick={() => handleSearch()}
        disabled={!query.trim()}
      >
        <Sparkles className="h-4 w-4" />
        Generate Report
      </Button>
    </motion.div>
  );
}
