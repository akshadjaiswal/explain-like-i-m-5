/**
 * Card displaying a single complexity level explanation
 * with cute retry button for failed generations
 */

"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ComplexityLevel } from "@/types";
import { ComplexityBadge } from "./complexity-badge";
import { CacheIndicator } from "./cache-indicator";
import { StreamingText } from "./streaming-text";
import { LEVEL_DESCRIPTIONS, READING_SPEED_WPM } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { RefreshCw, Sparkles, Home, AlertCircle, Copy, Check, Clock, FileText, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface LevelCardProps {
  level: ComplexityLevel;
  content: string;
  cached?: boolean;
  isLoading?: boolean;
  startDelay?: number;
  error?: string | null;
  isRetrying?: boolean;
  onRetry?: () => void;
  truncated?: boolean;
  wordCount?: number;
  createdAt?: Date;
  className?: string;
}

// Cute messages for empty/error states
const RETRY_MESSAGES = {
  empty: {
    emoji: "🤔",
    title: "Oops! Nothing here yet",
    message: "This explanation seems to have wandered off...",
    button: "Generate it for me!",
    icon: Sparkles,
  },
  error: {
    emoji: "😅",
    title: "Well, this is awkward...",
    message: "Something went wrong, but we can try again!",
    button: "Let's retry!",
    icon: RefreshCw,
  },
};

// Helper to get error type and suggestion
function getErrorTypeAndSuggestion(error: string): { type: string; suggestion: string } {
  const lowerError = error.toLowerCase();

  if (lowerError.includes('network') || lowerError.includes('fetch') || lowerError.includes('connection')) {
    return {
      type: 'Network Error',
      suggestion: 'Check your internet connection and try again.'
    };
  }

  if (lowerError.includes('timeout') || lowerError.includes('timed out')) {
    return {
      type: 'Timeout',
      suggestion: 'The topic might be too complex. Try a simpler or shorter query.'
    };
  }

  if (lowerError.includes('429') || lowerError.includes('rate limit')) {
    return {
      type: 'Too Many Requests',
      suggestion: 'Please wait 30 seconds before trying again.'
    };
  }

  if (lowerError.includes('500') || lowerError.includes('503') || lowerError.includes('server')) {
    return {
      type: 'Server Error',
      suggestion: 'Our service is temporarily down. Please try again in a few minutes.'
    };
  }

  // Default
  return {
    type: 'Error',
    suggestion: 'Try again or search for a different topic.'
  };
}

export function LevelCard({
  level,
  content,
  cached = false,
  isLoading = false,
  startDelay = 0,
  error = null,
  isRetrying = false,
  onRetry,
  truncated = false,
  wordCount,
  createdAt,
  className,
}: LevelCardProps) {
  const showLoadingState = (isLoading || isRetrying) && !content;
  const showEmptyState = !content && !isLoading && !isRetrying && !error;
  const showErrorState = !content && !isLoading && !isRetrying && error;

  const retryState = showErrorState ? RETRY_MESSAGES.error : RETRY_MESSAGES.empty;
  const RetryIcon = retryState.icon;

  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const effectiveWordCount = wordCount ?? (content ? content.trim().split(/\s+/).length : 0);
  const readingTimeMin = Math.max(1, Math.ceil(effectiveWordCount / READING_SPEED_WPM));

  const freshnessLabel = createdAt
    ? (() => {
        const diffMs = Date.now() - createdAt.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays}d ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
        return `${Math.floor(diffDays / 30)}mo ago`;
      })()
    : null;

  const handleCopy = async () => {
    if (!content) return;
    try {
      // Strip markdown for clipboard
      const plain = content
        .replace(/#{1,6}\s+/g, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/`{1,3}[^`]*`{1,3}/g, (m) => m.replace(/`/g, ""))
        .replace(/\n{2,}/g, "\n\n")
        .trim();
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <Card className={cn("transition-all duration-300", className)}>
      <CardHeader className="pb-3 md:pb-4">
        <div className="flex items-start justify-between gap-2 md:gap-4">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-base md:text-lg font-mono">
              <ComplexityBadge level={level} />
            </CardTitle>
            <p className="text-xs md:text-sm text-muted-foreground">
              {LEVEL_DESCRIPTIONS[level]}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {content && (
              <>
                <button
                  onClick={handleCopy}
                  title="Copy explanation"
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
                <div className="animate-in fade-in duration-300">
                  <CacheIndicator cached={cached} />
                </div>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Truncation warning */}
        {truncated && content && (
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-700 dark:text-amber-400 text-xs">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>This explanation may be incomplete.</span>
            {onRetry && (
              <button
                onClick={onRetry}
                className="ml-auto font-semibold underline underline-offset-2 hover:no-underline"
              >
                Regenerate
              </button>
            )}
          </div>
        )}

        {/* Loading State */}
        {showLoadingState && (
          <div className="flex flex-col items-center justify-center min-h-[200px] text-muted-foreground gap-4 animate-in fade-in duration-300">
            <div className="w-full max-w-md space-y-3">
              <div className="h-3 w-full bg-primary/20 rounded animate-pulse"></div>
              <div className="h-3 w-[90%] bg-primary/20 rounded animate-pulse" style={{ animationDelay: "100ms" }}></div>
              <div className="h-3 w-[95%] bg-primary/20 rounded animate-pulse" style={{ animationDelay: "200ms" }}></div>
              <div className="pt-2"></div>
              <div className="h-3 w-full bg-primary/20 rounded animate-pulse" style={{ animationDelay: "300ms" }}></div>
              <div className="h-3 w-[85%] bg-primary/20 rounded animate-pulse" style={{ animationDelay: "400ms" }}></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce"></div>
              <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
              <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
            <p className="text-sm font-medium">
              {isRetrying ? "Retrying..." : "Generating explanation..."}
            </p>
          </div>
        )}

        {/* Content State */}
        {content && (
          <>
            <div className={cn(
              "animate-in fade-in slide-in-from-bottom-2 duration-500 overflow-hidden transition-all",
              collapsed && "max-h-48"
            )}>
              <StreamingText
                text={content}
                isStreaming={false}
                startDelay={startDelay}
                skipAnimation={cached}
                className="text-foreground"
              />
            </div>

            {/* Collapse toggle for long content */}
            {effectiveWordCount > 300 && (
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                {collapsed ? "Show full explanation" : "Collapse"}
              </button>
            )}

            {/* Content metrics bar */}
            <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {effectiveWordCount} words
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {readingTimeMin} min read
              </span>
              {freshnessLabel && (
                <span className="ml-auto">{cached ? "Cached" : "Fresh"} · {freshnessLabel}</span>
              )}
            </div>
          </>
        )}

        {/* Empty State - Show retry button */}
        {showEmptyState && onRetry && (
          <div className="flex flex-col items-center justify-center min-h-[200px] text-center px-6 animate-in fade-in duration-300">
            <div className="text-6xl mb-4 animate-bounce">{retryState.emoji}</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">{retryState.title}</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">{retryState.message}</p>
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
            >
              <RetryIcon className="w-4 h-4" />
              {retryState.button}
            </button>
          </div>
        )}

        {/* Error State */}
        {showErrorState && onRetry && (() => {
          const { type: errorType, suggestion } = getErrorTypeAndSuggestion(error || "");
          return (
            <div className="flex flex-col items-center justify-center min-h-[200px] text-center px-6 animate-in fade-in duration-300 space-y-4">
              <div className="text-6xl mb-2 animate-bounce">{retryState.emoji}</div>
              <div className="space-y-2 max-w-sm">
                <h3 className="text-lg font-semibold text-foreground">{retryState.title}</h3>
                <p className="text-sm text-muted-foreground">{retryState.message}</p>
              </div>
              {error && (
                <div className="w-full max-w-sm space-y-2">
                  <div className="flex items-center gap-2 justify-center text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    <p className="text-sm font-semibold">{errorType}</p>
                  </div>
                  <p className="text-xs text-destructive font-mono bg-destructive/10 px-3 py-2 rounded">
                    {error}
                  </p>
                </div>
              )}
              <div className="w-full max-w-sm bg-muted/50 px-4 py-3 rounded-lg">
                <p className="text-xs text-muted-foreground font-medium">💡 {suggestion}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full max-w-sm">
                <button
                  onClick={onRetry}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                >
                  <RetryIcon className="w-4 h-4" />
                  {retryState.button}
                </button>
                <Link
                  href="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-background border border-border text-foreground rounded-lg font-medium hover:bg-accent transition-all hover:scale-105 active:scale-95"
                >
                  <Home className="w-4 h-4" />
                  Try Different Topic
                </Link>
              </div>
            </div>
          );
        })()}
      </CardContent>
    </Card>
  );
}
