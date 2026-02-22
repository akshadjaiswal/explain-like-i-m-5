import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SearchBar } from "@/components/search/search-bar";
import { TrendingTopics } from "@/components/home/trending-topics";
import { getTrendingTopics } from "@/lib/cache/service";
import { APP_CONFIG } from "@/lib/constants";
import { Sparkles, Link2, Brain, Atom, Zap, Clock, Shield } from "lucide-react";

export default async function Home() {
  // Fetch trending topics server-side
  const trendingTopics = await getTrendingTopics(12);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section - Enhanced with decorative elements */}
        <section className="relative border-b overflow-hidden">
          {/* Background gradient with decorative blur circles */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
          <div className="absolute top-20 right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />

          <div className="relative container mx-auto max-w-6xl px-4 sm:px-6 py-16 md:py-24">
            <div className="flex flex-col items-center justify-center gap-8 text-center">
              {/* Badge + Enhanced heading */}
              <div className="space-y-5 max-w-4xl">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">AI-Powered Learning</span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight font-mono leading-tight">
                  Understand{" "}
                  <span className="relative inline-block">
                    <span className="text-primary">Any Topic</span>
                    {/* SVG underline decoration */}
                    <svg className="absolute -bottom-2 left-0 w-full h-3 text-primary/30" viewBox="0 0 200 12" preserveAspectRatio="none">
                      <path d="M0,7 Q50,3 100,7 T200,7" fill="none" stroke="currentColor" strokeWidth="3" />
                    </svg>
                  </span>
                  <br />
                  at Your Level
                </h1>

                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  From <span className="font-semibold text-teal-600">ELI5</span> to{" "}
                  <span className="font-semibold text-rose-600">PhD-level</span> —
                  get explanations tailored to your understanding.
                </p>
              </div>

              {/* Enhanced search bar with accessibility note */}
              <div className="w-full max-w-2xl">
                <div className="relative">
                  <SearchBar
                    placeholder="What do you want to understand today?"
                    autoFocus
                  />
                  <p className="mt-3 text-xs text-muted-foreground text-center">
                    ⌨️ Keyboard navigation supported • ♿ Fully accessible
                  </p>
                </div>
              </div>

              {/* Enhanced quick actions with icons */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">Popular topics:</span>
                <a
                  href="/explain/blockchain"
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-teal-500/10 to-teal-500/5 border border-teal-500/20 hover:border-teal-500/40 hover:shadow-md hover:scale-105 transition-all"
                >
                  <Link2 className="w-4 h-4 text-teal-600" />
                  <span className="font-medium">Blockchain</span>
                </a>
                <a
                  href="/explain/machine-learning"
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-amber-500/10 to-amber-500/5 border border-amber-500/20 hover:border-amber-500/40 hover:shadow-md hover:scale-105 transition-all"
                >
                  <Brain className="w-4 h-4 text-amber-600" />
                  <span className="font-medium">Machine Learning</span>
                </a>
                <a
                  href="/explain/quantum-physics"
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 hover:border-blue-500/40 hover:shadow-md hover:scale-105 transition-all"
                >
                  <Atom className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">Quantum Physics</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Trending Topics Section */}
        <section className="container mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 md:py-16">
          <TrendingTopics topics={trendingTopics} />
        </section>

        {/* Features Section - Enhanced with icons and hover effects */}
        <section className="border-t bg-muted/30">
          <div className="container mx-auto max-w-6xl px-4 py-16">
            <div className="grid gap-8 md:grid-cols-3">
              {/* Feature 1 */}
              <div className="group relative p-6 rounded-2xl border bg-card hover:shadow-lg transition-all">
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-xl font-bold font-mono mb-3">4 Complexity Levels</h3>
                <p className="text-muted-foreground leading-relaxed">
                  From ELI5 to PhD-level explanations, all in one place. Choose your learning depth.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group relative p-6 rounded-2xl border bg-card hover:shadow-lg transition-all">
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold font-mono mb-3">Instant Results</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Smart caching delivers explanations in under 200ms. Lightning-fast learning.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group relative p-6 rounded-2xl border bg-card hover:shadow-lg transition-all">
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold font-mono mb-3">AI-Powered</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Powered by Google's Gemini AI for accurate, detailed, reliable explanations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
