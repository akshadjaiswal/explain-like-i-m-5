/**
 * API route for fetching trending topics
 */

import { NextRequest } from "next/server";
import { getTrendingTopics } from "@/lib/cache/service";
import { UI_CONFIG } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limitParam = searchParams.get("limit");
    const parsed = parseInt(limitParam ?? "", 10);
    const limit =
      Number.isFinite(parsed) && parsed > 0
        ? Math.min(parsed, 50)
        : UI_CONFIG.TRENDING_TOPICS_LIMIT;

    const topics = await getTrendingTopics(limit);

    return Response.json({ topics });
  } catch (error) {
    console.error("[topics/trending] error:", error);
    return Response.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
