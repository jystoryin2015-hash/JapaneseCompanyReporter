"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ReportCardProps {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function ReportCard({ id, title, children, className, delay = 0 }: ReportCardProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className={cn("overflow-hidden", className)}>
        <CardHeader className="border-b border-border/40 bg-muted/30">
          <CardTitle className="text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent className="p-6">{children}</CardContent>
      </Card>
    </motion.section>
  );
}
