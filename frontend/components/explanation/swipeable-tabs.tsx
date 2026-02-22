/**
 * Swipeable tabs for mobile touch navigation
 * Enables swipe gestures between complexity levels
 */

'use client'

import { motion, PanInfo } from 'framer-motion'
import { ComplexityLevel } from '@/types'
import { COMPLEXITY_LEVELS } from '@/lib/constants'
import { haptics } from '@/lib/utils/haptics'

interface SwipeableTabsProps {
  currentLevel: ComplexityLevel
  onLevelChange: (level: ComplexityLevel) => void
  children: React.ReactNode
}

const SWIPE_THRESHOLD = 50 // pixels needed to trigger swipe

export function SwipeableTabs({
  currentLevel,
  onLevelChange,
  children
}: SwipeableTabsProps) {
  const levels = Object.values(COMPLEXITY_LEVELS) as ComplexityLevel[]

  const handleDragEnd = (_: any, info: PanInfo) => {
    const currentIndex = levels.indexOf(currentLevel)

    if (info.offset.x > SWIPE_THRESHOLD && currentIndex > 0) {
      // Swipe right - go to previous tab
      haptics.impact() // Haptic feedback on successful swipe
      onLevelChange(levels[currentIndex - 1])
    } else if (info.offset.x < -SWIPE_THRESHOLD && currentIndex < levels.length - 1) {
      // Swipe left - go to next tab
      haptics.impact() // Haptic feedback on successful swipe
      onLevelChange(levels[currentIndex + 1])
    }
  }

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      className="touch-pan-y select-none cursor-grab active:cursor-grabbing"
    >
      {children}
    </motion.div>
  )
}
