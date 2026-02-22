/**
 * Related topics section for content discovery
 * Shows trending topics (excluding current topic)
 */

'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'

interface RelatedTopicsProps {
  currentSlug: string
  className?: string
}

export function RelatedTopics({ currentSlug, className }: RelatedTopicsProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['related', currentSlug],
    queryFn: async () => {
      const res = await fetch(`/api/topics/trending?limit=5`)
      if (!res.ok) throw new Error('Failed to fetch trending topics')
      const data = await res.json()
      // Filter out current topic and limit to 4
      return data.topics.filter((t: any) => t.slug !== currentSlug).slice(0, 4)
    },
  })

  // Don't show if loading or no topics
  if (isLoading || !data || data.length === 0) return null

  return (
    <section className={cn("mt-12 border-t pt-8", className)}>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <TrendingUp className="w-6 h-6" />
        Explore More Topics
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.map((topic: any) => (
          <Link
            key={topic.slug}
            href={`/explain/${topic.slug}`}
            className="group"
          >
            <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 hover:scale-[1.02] active:scale-[0.98]">
              <CardHeader>
                <CardTitle className="text-base group-hover:text-primary transition-colors">
                  {topic.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {topic.viewCount?.toLocaleString() || 0} views
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}
