/**
 * Tabbed interface for switching between complexity levels
 */

"use client";

import { useRef, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ComplexityLevel } from "@/types";
import { COMPLEXITY_LEVELS, LEVEL_LABELS, ANIMATION } from "@/lib/constants";
import { LevelCard } from "./level-card";
import { SwipeableTabs } from "./swipeable-tabs";
import { SwipeHint } from "./swipe-hint";
import { cn } from "@/lib/utils";
import { getFocusClasses } from "@/lib/design-system/utils";
import { Zap, TrendingUp, BookOpen, GraduationCap, LayoutGrid, Rows3 } from 'lucide-react';

interface LevelTabsProps {
  explanations: Record<ComplexityLevel, string>;
  cachedStates?: Record<ComplexityLevel, boolean>;
  defaultLevel?: ComplexityLevel;
  isLoading?: boolean;
  className?: string;
  onRetryLevel?: (level: ComplexityLevel) => void;
  retryingLevels?: Record<ComplexityLevel, boolean>;
  levelErrors?: Record<ComplexityLevel, string | null>;
  truncatedStates?: Record<ComplexityLevel, boolean>;
  wordCounts?: Record<ComplexityLevel, number>;
  createdAts?: Record<ComplexityLevel, Date>;
}

// Icon mapping for each complexity level
const LEVEL_ICONS: Record<ComplexityLevel, any> = {
  beginner: Zap,        // Lightning - fast/simple
  intermediate: TrendingUp,  // Growth - progressing
  advanced: BookOpen,   // Book - deep learning
  expert: GraduationCap  // Cap - mastery
};

// Enhanced active state styles with !important to override shadcn base styles
const LEVEL_STYLES: Record<ComplexityLevel, { activeClasses: string; iconColor: string }> = {
  beginner: {
    activeClasses: cn(
      "data-[state=active]:!bg-gradient-to-b data-[state=active]:from-teal-500/20 data-[state=active]:to-teal-500/5",
      "data-[state=active]:!border-b-[3px] data-[state=active]:!border-b-teal-500",
      "data-[state=active]:!text-teal-700 dark:data-[state=active]:!text-teal-400",
      "data-[state=active]:!font-bold",
      "data-[state=active]:shadow-md data-[state=active]:shadow-teal-500/30"
    ),
    iconColor: "data-[state=active]:text-teal-600"
  },
  intermediate: {
    activeClasses: cn(
      "data-[state=active]:!bg-gradient-to-b data-[state=active]:from-amber-500/20 data-[state=active]:to-amber-500/5",
      "data-[state=active]:!border-b-[3px] data-[state=active]:!border-b-amber-500",
      "data-[state=active]:!text-amber-700 dark:data-[state=active]:!text-amber-400",
      "data-[state=active]:!font-bold",
      "data-[state=active]:shadow-md data-[state=active]:shadow-amber-500/30"
    ),
    iconColor: "data-[state=active]:text-amber-600"
  },
  advanced: {
    activeClasses: cn(
      "data-[state=active]:!bg-gradient-to-b data-[state=active]:from-blue-500/20 data-[state=active]:to-blue-500/5",
      "data-[state=active]:!border-b-[3px] data-[state=active]:!border-b-blue-500",
      "data-[state=active]:!text-blue-700 dark:data-[state=active]:!text-blue-400",
      "data-[state=active]:!font-bold",
      "data-[state=active]:shadow-md data-[state=active]:shadow-blue-500/30"
    ),
    iconColor: "data-[state=active]:text-blue-600"
  },
  expert: {
    activeClasses: cn(
      "data-[state=active]:!bg-gradient-to-b data-[state=active]:from-rose-500/20 data-[state=active]:to-rose-500/5",
      "data-[state=active]:!border-b-[3px] data-[state=active]:!border-b-rose-500",
      "data-[state=active]:!text-rose-700 dark:data-[state=active]:!text-rose-400",
      "data-[state=active]:!font-bold",
      "data-[state=active]:shadow-md data-[state=active]:shadow-rose-500/30"
    ),
    iconColor: "data-[state=active]:text-rose-600"
  }
};

export function LevelTabs({
  explanations,
  cachedStates = {} as Record<ComplexityLevel, boolean>,
  defaultLevel = COMPLEXITY_LEVELS.BEGINNER,
  isLoading = false,
  className,
  onRetryLevel,
  retryingLevels = {} as Record<ComplexityLevel, boolean>,
  levelErrors = {} as Record<ComplexityLevel, string | null>,
  truncatedStates = {} as Record<ComplexityLevel, boolean>,
  wordCounts = {} as Record<ComplexityLevel, number>,
  createdAts = {} as Record<ComplexityLevel, Date>,
}: LevelTabsProps) {
  const levels = Object.values(COMPLEXITY_LEVELS) as ComplexityLevel[];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeLevel, setActiveLevel] = useState<ComplexityLevel>(defaultLevel);
  const [compareMode, setCompareMode] = useState(false);

  // Scroll active tab into view when it changes
  useEffect(() => {
    const activeTabElement = tabRefs.current[activeLevel];
    if (activeTabElement) {
      activeTabElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [activeLevel]);

  return (
    <div className={cn("w-full", className)}>
      {/* Compare mode toggle — desktop only */}
      <div className="hidden sm:flex justify-end mb-2">
        <button
          onClick={() => setCompareMode((c) => !c)}
          title={compareMode ? "Switch to tab view" : "Compare all levels side by side"}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
            compareMode
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
          )}
        >
          {compareMode ? <Rows3 className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
          {compareMode ? "Tab view" : "Compare all"}
        </button>
      </div>

      {/* Compare mode: 2-col grid showing all levels at once */}
      {compareMode && (
        <div className="hidden sm:grid grid-cols-2 gap-4">
          {levels.map((level) => (
            <LevelCard
              key={level}
              level={level}
              content={explanations[level] || ""}
              cached={cachedStates[level] || false}
              isLoading={isLoading}
              startDelay={ANIMATION.stagger[level]}
              error={levelErrors[level] || null}
              isRetrying={retryingLevels[level] || false}
              onRetry={onRetryLevel ? () => onRetryLevel(level) : undefined}
              truncated={truncatedStates[level] || false}
              wordCount={wordCounts[level]}
              createdAt={createdAts[level]}
            />
          ))}
        </div>
      )}

      {/* Tab mode (default) */}
      {!compareMode && (
        <Tabs value={activeLevel} onValueChange={(value) => setActiveLevel(value as ComplexityLevel)} className="w-full">
          <TabsList className="grid w-full h-auto grid-cols-2 gap-2 p-2 font-mono sm:grid-cols-4 sm:p-2 md:gap-1.5 md:p-1">
            {levels.map((level) => {
              const Icon = LEVEL_ICONS[level];
              return (
                <TabsTrigger
                  key={level}
                  value={level}
                  ref={(el) => {
                    tabRefs.current[level] = el;
                  }}
                  className={cn(
                    "relative w-full justify-center",
                    "text-xs sm:text-sm md:text-base leading-tight",
                    "min-h-[52px] sm:min-h-[48px]",
                    "px-3 py-3 sm:px-4 md:px-5",
                    "font-medium",
                    "transition-all duration-300",
                    "border-b-2 border-transparent",
                    "text-muted-foreground",
                    "hover:bg-muted/50",
                    "active:scale-95",
                    LEVEL_STYLES[level].activeClasses,
                    getFocusClasses()
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={cn("w-4 h-4", "text-muted-foreground", LEVEL_STYLES[level].iconColor)} />
                    <span>{LEVEL_LABELS[level]}</span>
                  </div>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* Mobile: Single swipeable card */}
          <div className="sm:hidden mt-4 md:mt-6 relative">
            <SwipeHint />
            <SwipeableTabs currentLevel={activeLevel} onLevelChange={setActiveLevel}>
              <LevelCard
                level={activeLevel}
                content={explanations[activeLevel] || ""}
                cached={cachedStates[activeLevel] || false}
                isLoading={isLoading}
                startDelay={ANIMATION.stagger[activeLevel]}
                error={levelErrors[activeLevel] || null}
                isRetrying={retryingLevels[activeLevel] || false}
                onRetry={onRetryLevel ? () => onRetryLevel(activeLevel) : undefined}
                truncated={truncatedStates[activeLevel] || false}
                wordCount={wordCounts[activeLevel]}
                createdAt={createdAts[activeLevel]}
              />
            </SwipeableTabs>
          </div>

          {/* Desktop: Tab content */}
          <div className="hidden sm:block">
            {levels.map((level) => (
              <TabsContent key={level} value={level} className="mt-4 md:mt-6">
                <LevelCard
                  level={level}
                  content={explanations[level] || ""}
                  cached={cachedStates[level] || false}
                  isLoading={isLoading}
                  startDelay={ANIMATION.stagger[level]}
                  error={levelErrors[level] || null}
                  isRetrying={retryingLevels[level] || false}
                  onRetry={onRetryLevel ? () => onRetryLevel(level) : undefined}
                  truncated={truncatedStates[level] || false}
                  wordCount={wordCounts[level]}
                  createdAt={createdAts[level]}
                />
              </TabsContent>
            ))}
          </div>
        </Tabs>
      )}
    </div>
  );
}
