/**
 * Main explanation viewer component
 * Uses non-streaming API with client-side animation for reliability
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { LevelTabs } from "./level-tabs";
import { ExplanationLoadingSkeleton } from "./loading-skeleton";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ComplexityLevel, Explanation } from "@/types";
import { COMPLEXITY_LEVELS } from "@/lib/constants";
import { toast } from "sonner";

interface ExplanationViewerProps {
  slug: string;
  topicTitle: string;
  cached: Explanation[] | null;
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;
const REQUEST_TIMEOUT_MS = 60000; // 60 seconds

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

export function ExplanationViewer({
  slug,
  topicTitle,
  cached,
}: ExplanationViewerProps) {
  const [explanations, setExplanations] = useState<
    Record<ComplexityLevel, string>
  >(() => {
    const initial = {} as Record<ComplexityLevel, string>;
    cached?.forEach((exp) => {
      initial[exp.complexityLevel] = exp.content;
    });
    return initial;
  });

  const [cachedStates, setCachedStates] = useState<
    Record<ComplexityLevel, boolean>
  >(() => {
    const initial = {} as Record<ComplexityLevel, boolean>;
    cached?.forEach((exp) => {
      initial[exp.complexityLevel] = true;
    });
    return initial;
  });

  const [truncatedStates, setTruncatedStates] = useState<
    Record<ComplexityLevel, boolean>
  >({} as Record<ComplexityLevel, boolean>);

  const [wordCounts, setWordCounts] = useState<
    Record<ComplexityLevel, number>
  >(() => {
    const initial = {} as Record<ComplexityLevel, number>;
    cached?.forEach((exp) => {
      initial[exp.complexityLevel] = exp.wordCount;
    });
    return initial;
  });

  const [createdAts, setCreatedAts] = useState<
    Record<ComplexityLevel, Date>
  >(() => {
    const initial = {} as Record<ComplexityLevel, Date>;
    cached?.forEach((exp) => {
      initial[exp.complexityLevel] = exp.createdAt;
    });
    return initial;
  });

  const [isLoading, setIsLoading] = useState(!cached || cached.length === 0);
  const [loadingMessage, setLoadingMessage] = useState("Generating explanations...");
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [progress, setProgress] = useState(0);

  // Per-level retry state
  const [retryingLevels, setRetryingLevels] = useState<
    Record<ComplexityLevel, boolean>
  >({} as Record<ComplexityLevel, boolean>);

  const [levelErrors, setLevelErrors] = useState<
    Record<ComplexityLevel, string | null>
  >({} as Record<ComplexityLevel, string | null>);

  // Track if we've already fetched to prevent duplicate calls
  const hasFetchedRef = useRef(false);
  const currentSlugRef = useRef(slug);

  useEffect(() => {
    // Reset state when slug changes for smooth navigation
    if (currentSlugRef.current !== slug) {
      hasFetchedRef.current = false;
      currentSlugRef.current = slug;

      // Clear previous content immediately for better UX
      setExplanations({} as Record<ComplexityLevel, string>);
      setCachedStates({} as Record<ComplexityLevel, boolean>);
      setIsLoading(true);
      setError(null);
      setRetryCount(0);
      setLoadingMessage("Generating explanations...");

      // If we have cached data, populate immediately
      if (cached && cached.length > 0) {
        const initial = {} as Record<ComplexityLevel, string>;
        const cachedState = {} as Record<ComplexityLevel, boolean>;
        cached.forEach((exp) => {
          initial[exp.complexityLevel] = exp.content;
          cachedState[exp.complexityLevel] = true;
        });
        setExplanations(initial);
        setCachedStates(cachedState);
      }
    }

    // If all explanations are cached, no need to fetch
    if (cached && cached.length === 4) {
      setIsLoading(false);
      hasFetchedRef.current = true;
      return;
    }

    // Prevent duplicate fetches
    if (hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;

    // Generate explanations with retry logic
    const generateExplanations = async (attemptNumber: number = 0) => {
      try {
        if (attemptNumber > 0) {
          setLoadingMessage(`Retrying... (Attempt ${attemptNumber + 1}/${MAX_RETRIES + 1})`);
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attemptNumber));
        } else {
          setLoadingMessage("Generating explanations...");
          setProgress(0);
        }

        // Start progress animation
        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            // Simulate progress: fast to 60%, slow to 90%, wait at 90%
            if (prev < 60) return prev + 2;
            if (prev < 90) return prev + 0.5;
            return prev;
          });
        }, 200);

        try {

          const response = await fetchWithTimeout(
            "/api/explain",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                topic: topicTitle,
                levels: Object.values(COMPLEXITY_LEVELS),
              }),
            },
            REQUEST_TIMEOUT_MS
          );

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
              errorData.error || `Server returned ${response.status}`
            );
          }

          const data = await response.json();

          if (data.explanations) {
            const newExplanations = {} as Record<ComplexityLevel, string>;
            const newCached = {} as Record<ComplexityLevel, boolean>;
            const newTruncated = {} as Record<ComplexityLevel, boolean>;
            const newWordCounts = {} as Record<ComplexityLevel, number>;
            const newCreatedAts = {} as Record<ComplexityLevel, Date>;

            data.explanations.forEach((exp: Explanation) => {
              newExplanations[exp.complexityLevel] = exp.content;
              newCached[exp.complexityLevel] = data.cached || false;
              newTruncated[exp.complexityLevel] = exp.truncated || false;
              newWordCounts[exp.complexityLevel] = exp.wordCount || 0;
              newCreatedAts[exp.complexityLevel] = exp.createdAt ? new Date(exp.createdAt) : new Date();
            });

            setExplanations(newExplanations);
            setCachedStates(newCached);
            setTruncatedStates(newTruncated);
            setWordCounts(newWordCounts);
            setCreatedAts(newCreatedAts);
            setProgress(100); // Complete progress
            setIsLoading(false);
            setError(null);

            // Success toast
            const generatedCount = data.generatedCount || 0;
            if (generatedCount > 0) {
              toast.success('Explanations generated!', {
                description: `Generated ${generatedCount} level${generatedCount > 1 ? 's' : ''} successfully`,
                duration: 3000,
              });
            } else if (data.cached) {
              toast.info('Loaded from cache', {
                description: 'Instant response - no generation needed',
                duration: 2000,
              });
            }
          } else {
            throw new Error("Invalid response format");
          }
        } finally {
          clearInterval(progressInterval);
        }
      } catch (err) {
        console.error(`Error generating explanations (attempt ${attemptNumber + 1}):`, err);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to generate explanations";

        // Retry on failure (up to MAX_RETRIES)
        if (attemptNumber < MAX_RETRIES) {
          setRetryCount(attemptNumber + 1);
          return generateExplanations(attemptNumber + 1);
        }

        // All retries exhausted - show error BUT keep any cached content
        if (Object.keys(explanations).length > 0) {
          const availableCount = Object.keys(explanations).length;
          const errorMsg = `Couldn't load all levels. Showing ${availableCount} available explanations.`;
          setError(errorMsg);

          // Warning toast for partial failure
          toast.warning('Partial failure', {
            description: `Only ${availableCount} level${availableCount > 1 ? 's' : ''} available. Some failed to generate.`,
            duration: 5000,
          });
        } else {
          setError(
            `${errorMessage}. Please try again or search for a different topic.`
          );

          // Error toast for complete failure
          toast.error('Generation failed', {
            description: errorMessage,
            duration: 5000,
          });
        }
        setIsLoading(false);
      }
    };

    generateExplanations();
  }, [slug]); // Only re-run when slug changes, not on every render

  // Handler for retrying a single level
  const handleRetryLevel = async (level: ComplexityLevel) => {
    console.log(`🔄 Retrying level: ${level}`);

    // Set retrying state
    setRetryingLevels((prev) => ({ ...prev, [level]: true }));
    setLevelErrors((prev) => ({ ...prev, [level]: null }));

    try {
      const response = await fetchWithTimeout(
        "/api/explain/retry",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            topic: topicTitle,
            topicSlug: slug,
            level,
          }),
        },
        REQUEST_TIMEOUT_MS
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server returned ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.explanation) {
        const exp: Explanation = data.explanation;
        setExplanations((prev) => ({ ...prev, [level]: exp.content }));
        setCachedStates((prev) => ({ ...prev, [level]: false }));
        setTruncatedStates((prev) => ({ ...prev, [level]: exp.truncated || false }));
        setWordCounts((prev) => ({ ...prev, [level]: exp.wordCount || 0 }));
        setCreatedAts((prev) => ({ ...prev, [level]: exp.createdAt ? new Date(exp.createdAt) : new Date() }));
        console.log(`✅ Successfully retried ${level} level`);

        // Success toast for retry
        toast.success('Level generated!', {
          description: `${level.charAt(0).toUpperCase() + level.slice(1)} level ready`,
          duration: 3000,
        });
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error(`❌ Failed to retry ${level} level:`, err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate explanation";
      setLevelErrors((prev) => ({ ...prev, [level]: errorMessage }));

      // Error toast for retry failure
      toast.error('Retry failed', {
        description: `Could not generate ${level} level: ${errorMessage}`,
        duration: 5000,
      });
    } finally {
      setRetryingLevels((prev) => ({ ...prev, [level]: false }));
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-destructive">
            Error: {error}
          </p>
          {retryCount > 0 && (
            <p className="text-sm text-muted-foreground">
              Failed after {retryCount + 1} attempt{retryCount > 0 ? "s" : ""}.
            </p>
          )}
          <button
            onClick={() => {
              hasFetchedRef.current = false;
              setError(null);
              setRetryCount(0);
              setIsLoading(true);
              // Don't clear explanations - keep cached content visible
              // Just re-trigger the fetch by updating the ref
            }}
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Show skeleton if loading AND no content yet
  const hasAnyContent = Object.values(explanations).some(
    (content) => content && content.length > 0
  );

  if (isLoading && !hasAnyContent) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground animate-pulse">
            {loadingMessage}
          </p>
        </div>

        {/* Progress indicator */}
        {progress > 0 && (
          <ProgressBar
            progress={progress}
            label="Generating explanations"
            className="max-w-md mx-auto"
          />
        )}

        <ExplanationLoadingSkeleton />
      </div>
    );
  }

  return (
    <LevelTabs
      explanations={explanations}
      cachedStates={cachedStates}
      isLoading={isLoading}
      onRetryLevel={handleRetryLevel}
      retryingLevels={retryingLevels}
      levelErrors={levelErrors}
      truncatedStates={truncatedStates}
      wordCounts={wordCounts}
      createdAts={createdAts}
    />
  );
}
