/**
 * API route for generating explanations
 * Returns complete JSON responses for better reliability
 * Uses multi-provider LLM client: Groq (primary) → Gemini fallbacks
 */

import { NextRequest } from "next/server";
import { generateExplanationComplete } from "@/lib/llm/client";
import {
  getCachedExplanations,
  saveExplanation,
  getOrCreateTopic,
} from "@/lib/cache/service";
import { createSlug, slugToTitle } from "@/lib/utils/slugify";
import { COMPLEXITY_LEVELS, LEVEL_MIN_WORDS } from "@/lib/constants";
import { ComplexityLevel, Explanation } from "@/types";

const GENERATION_TIMEOUT_MS = 45000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Generation timed out after ${ms / 1000}s (${label})`)), ms)
    ),
  ]);
}

function isLikelyTruncated(content: string, level: ComplexityLevel): boolean {
  const wordCount = content.trim().split(/\s+/).length;
  const endsCleanly = /[.!?]\s*$/.test(content.trim());
  return wordCount < LEVEL_MIN_WORDS[level] || !endsCleanly;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic, levels } = body;

    if (!topic || typeof topic !== "string") {
      return Response.json(
        { error: "Topic is required and must be a string" },
        { status: 400 }
      );
    }

    if (topic.length > 200) {
      return Response.json(
        { error: "Topic must be 200 characters or fewer" },
        { status: 400 }
      );
    }

    const topicSlug = createSlug(topic);
    const topicTitle = slugToTitle(topicSlug);

    // Whitelist-validate levels; fall back to all 4 if none valid
    const VALID_LEVELS = new Set(Object.values(COMPLEXITY_LEVELS));
    const filteredLevels = Array.isArray(levels)
      ? (levels as unknown[])
          .filter((l): l is ComplexityLevel =>
            typeof l === "string" && VALID_LEVELS.has(l as ComplexityLevel)
          )
          .slice(0, 4)
      : [];
    const requestedLevels: ComplexityLevel[] =
      filteredLevels.length > 0
        ? filteredLevels
        : [
            COMPLEXITY_LEVELS.BEGINNER,
            COMPLEXITY_LEVELS.INTERMEDIATE,
            COMPLEXITY_LEVELS.ADVANCED,
            COMPLEXITY_LEVELS.EXPERT,
          ];

    // Check cache first
    const cached = await getCachedExplanations(topicSlug);
    const cachedByLevel = new Map<ComplexityLevel, Explanation>();
    const needsRefresh = cached?.some((item) => (item as Explanation & { needsRefresh?: boolean }).needsRefresh) ?? false;
    cached?.forEach((item) => cachedByLevel.set(item.complexityLevel, item));

    // Create or update topic
    await getOrCreateTopic(topicSlug, topicTitle);

    // Separate cached and missing levels
    const results: Explanation[] = [];
    const levelsToGenerate: ComplexityLevel[] = [];

    for (const level of requestedLevels) {
      const cachedLevel = cachedByLevel.get(level);
      if (cachedLevel) {
        results.push(cachedLevel);
      } else {
        levelsToGenerate.push(level);
      }
    }

    // Generate missing levels in parallel for speed
    if (levelsToGenerate.length > 0) {
      console.log(`Generating ${levelsToGenerate.length} missing levels in parallel...`);

      const generationPromises = levelsToGenerate.map(async (level) => {
        try {
          console.log(`🔄 Generating ${level} level...`);

          const content = await withTimeout(
            generateExplanationComplete({ topic: topicTitle, level }),
            GENERATION_TIMEOUT_MS,
            level
          );

          const truncated = isLikelyTruncated(content, level);

          if (truncated) {
            console.warn(`⚠️ ${level} explanation appears truncated (${content.trim().split(/\s+/).length} words). Skipping cache.`);
            // Return without caching — still send to user with truncated flag
            return {
              id: `temp-${level}-${Date.now()}`,
              topicSlug,
              topicTitle,
              complexityLevel: level,
              content,
              wordCount: content.trim().split(/\s+/).length,
              createdAt: new Date(),
              lastAccessed: new Date(),
              accessCount: 0,
              truncated: true,
            } satisfies Explanation;
          }

          // Save to cache only if not truncated
          const explanation = await saveExplanation(topicSlug, topicTitle, level, content);

          console.log(`✅ ${level} level generated successfully`);
          return { ...explanation, truncated: false };
        } catch (error) {
          console.error(`❌ Failed to generate ${level} level:`, error);
          throw new Error(
            `Failed to generate ${level} explanation: ${
              error instanceof Error ? error.message : "Unknown error"
            }`
          );
        }
      });

      // Wait for all generations to complete
      const generatedExplanations = await Promise.all(generationPromises);
      results.push(...generatedExplanations);
    }

    // Sort results to match requested order
    const sortedResults = requestedLevels
      .map((level) => results.find((r) => r.complexityLevel === level))
      .filter((r): r is Explanation => r !== undefined);

    // Fire-and-forget background refresh for stale cached content
    if (needsRefresh && levelsToGenerate.length === 0) {
      console.log("🔄 Background refresh triggered for stale content");
      // Delete old cache entries and regenerate asynchronously (no await)
      void (async () => {
        try {
          const supabase = (await import("@/lib/supabase/server")).createServiceClient();
          await supabase.from("explanations").delete().eq("topic_slug", topicSlug);
          await Promise.all(
            requestedLevels.map((level) =>
              generateExplanationComplete({ topic: topicTitle, level })
                .then((content) => {
                  if (!isLikelyTruncated(content, level)) {
                    return saveExplanation(topicSlug, topicTitle, level, content);
                  }
                })
                .catch((err) => console.error(`Background refresh failed for ${level}:`, err))
            )
          );
          console.log("✅ Background refresh complete");
        } catch (err) {
          console.error("Background refresh error:", err);
        }
      })();
    }

    return Response.json({
      topicSlug,
      topicTitle,
      explanations: sortedResults,
      cached: levelsToGenerate.length === 0,
      generatedCount: levelsToGenerate.length,
    });
  } catch (error) {
    console.error("[explain POST] error:", error);
    return Response.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const topicSlug = searchParams.get("slug");

    if (!topicSlug) {
      return Response.json(
        { error: "Topic slug is required" },
        { status: 400 }
      );
    }

    const cached = await getCachedExplanations(topicSlug);

    if (!cached || cached.length === 0) {
      return Response.json(
        { error: "No cached explanations found" },
        { status: 404 }
      );
    }

    const topicTitle = cached[0].topicTitle;

    return Response.json({
      topicSlug,
      topicTitle,
      explanations: cached,
      cached: true,
    });
  } catch (error) {
    console.error("[explain GET] error:", error);
    return Response.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
