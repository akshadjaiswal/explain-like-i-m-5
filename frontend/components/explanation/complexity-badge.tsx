/**
 * Badge component showing complexity level with color coding
 */

"use client";

import { Badge } from "@/components/ui/badge";
import { ComplexityLevel } from "@/types";
import { LEVEL_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getLevelClasses } from "@/lib/design-system/utils";

interface ComplexityBadgeProps {
  level: ComplexityLevel;
  className?: string;
}

export function ComplexityBadge({ level, className }: ComplexityBadgeProps) {
  const { bg, text, border } = getLevelClasses(level);

  return (
    <Badge
      variant="outline"
      className={cn("font-mono text-xs", bg, text, border, className)}
    >
      {LEVEL_LABELS[level]}
    </Badge>
  );
}
