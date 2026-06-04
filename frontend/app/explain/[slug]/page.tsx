/**
 * Explanation page - displays explanations for a topic at all complexity levels
 */

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ShareButton } from "@/components/explanation/share-button";
import { ExplanationViewer } from "@/components/explanation/explanation-viewer";
import { RelatedTopics } from "@/components/explanation/related-topics";
import { getCachedExplanations } from "@/lib/cache/service";
import { slugToTitle } from "@/lib/utils/slugify";
import { Metadata } from "next";

interface ExplainPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ExplainPageProps): Promise<Metadata> {
  const { slug } = await params;
  const safeSlug = slug.slice(0, 100).replace(/[^a-z0-9-]/gi, "");
  const title = slugToTitle(safeSlug);

  return {
    title: `${title} Explained | ExplainLevels`,
    description: `Understand ${title} at your level - from beginner to expert explanations.`,
  };
}

export default async function ExplainPage({ params }: ExplainPageProps) {
  const { slug } = await params;
  const safeSlug = slug.slice(0, 100).replace(/[^a-z0-9-]/gi, "");
  const topicTitle = slugToTitle(safeSlug);

  // Try to get cached explanations
  const cached = await getCachedExplanations(safeSlug);

  return (
    <div className="flex min-h-screen flex-col">
      <Header showSearch />

      <main className="flex-1">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-6 md:py-12">
          {/* Breadcrumbs */}
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: topicTitle, href: `/explain/${safeSlug}` }
            ]}
          />

          {/* Topic Header */}
          <div className="mb-6 md:mb-8 space-y-2">
            <div className="flex items-start justify-between gap-4 px-2 sm:px-0">
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight font-mono leading-tight">
                  {topicTitle}
                </h1>
                <p className="text-sm md:text-base text-muted-foreground mt-2">
                  Explained at four progressive complexity levels
                </p>
              </div>
              <ShareButton slug={safeSlug} title={topicTitle} />
            </div>
          </div>

          {/* Explanation Viewer */}
          <ExplanationViewer slug={safeSlug} topicTitle={topicTitle} cached={cached} />

          {/* Related Topics */}
          <RelatedTopics currentSlug={safeSlug} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
