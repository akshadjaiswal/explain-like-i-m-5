/**
 * Swipe hint component - shows animated chevrons on first mobile visit
 * Helps users discover swipe gesture functionality
 */

'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFirstVisit } from '@/lib/hooks/use-first-visit'

export function SwipeHint() {
  const [show, setShow] = useState(false)
  const { isFirstVisit, markVisited } = useFirstVisit('swipe-hint-seen')

  useEffect(() => {
    if (isFirstVisit) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        markVisited()
      }, 3000) // Auto-dismiss after 3 seconds
      return () => clearTimeout(timer)
    }
  }, [isFirstVisit, markVisited])

  if (!show) return null

  return (
    <>
      {/* Left chevron */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 animate-pulse pointer-events-none z-10">
        <ChevronLeft className="w-8 h-8 text-primary drop-shadow-lg" />
      </div>

      {/* Right chevron */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 animate-pulse pointer-events-none z-10">
        <ChevronRight className="w-8 h-8 text-primary drop-shadow-lg" />
      </div>

      {/* Optional: subtle background overlay to make chevrons more visible */}
      <div className="absolute inset-0 bg-black/5 pointer-events-none z-[9] rounded-lg" />
    </>
  )
}
