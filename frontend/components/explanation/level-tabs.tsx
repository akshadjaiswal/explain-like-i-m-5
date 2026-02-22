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
import { getActiveTabClasses, getFocusClasses } from "@/lib/design-system/utils";

interface LevelTabsProps {
  explanations: Record<ComplexityLevel, string>;
  cachedStates?: Record<ComplexityLevel, boolean>;
  defaultLevel?: ComplexityLevel;
  isLoading?: boolean;
  className?: string;
  onRetryLevel?: (level: ComplexityLevel) => void;
  retryingLevels?: Record<ComplexityLevel, boolean>;
  levelErrors?: Record<ComplexityLevel, string | null>;
}

// Get active tab styles from centralized design system
function getTabActiveClasses(level: ComplexityLevel): string {
  const classes = getActiveTabClasses(level);
  // Split on spaces and prefix each class with data-[state=active]:
  const classArray = classes.split(/\s+/).filter(Boolean);
  return classArray.map(cls => `data-[state=active]:${cls}`).join(' ');
}

export function LevelTabs({
  explanations,
  cachedStates = {} as Record<ComplexityLevel, boolean>,
  defaultLevel = COMPLEXITY_LEVELS.BEGINNER,
  isLoading = false,
  className,
  onRetryLevel,
  retryingLevels = {} as Record<ComplexityLevel, boolean>,
  levelErrors = {} as Record<ComplexityLevel, string | null>,
}: LevelTabsProps) {
  const levels = Object.values(COMPLEXITY_LEVELS) as ComplexityLevel[];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeLevel, setActiveLevel] = useState<ComplexityLevel>(defaultLevel);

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
    <Tabs value={activeLevel} onValueChange={(value) => setActiveLevel(value as ComplexityLevel)} className={cn("w-full", className)}>
      <TabsList className="grid w-full h-auto grid-cols-2 gap-2 p-2 font-mono sm:grid-cols-4 sm:p-2 md:gap-1.5 md:p-1">
        {levels.map((level) => (
          <TabsTrigger
            key={level}
            value={level}
            ref={(el) => {
              tabRefs.current[level] = el;
            }}
            className={cn(
              "w-full justify-center",
              "text-xs sm:text-sm md:text-base leading-tight",
              "min-h-[48px] sm:min-h-[42px]",
              "px-2 py-2 sm:px-3 md:px-4",
              "font-medium",
              "transition-all duration-200",
              "active:scale-95",
              getFocusClasses(),
              getTabActiveClasses(level)
            )}
          >
            {LEVEL_LABELS[level]}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Mobile: Single swipeable card */}
      <div className="sm:hidden mt-4 md:mt-6 relative">
        {/* Swipe hint - shows on first visit only */}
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
          />
        </SwipeableTabs>
      </div>

      {/* Desktop: All tabs visible */}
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
            />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
