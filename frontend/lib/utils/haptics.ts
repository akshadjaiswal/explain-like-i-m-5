/**
 * Haptic feedback utility using Vibration API
 * Provides tactile confirmation for mobile interactions
 * Gracefully degrades on unsupported devices/browsers
 */

/**
 * Check if Vibration API is supported
 */
function isHapticsSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator
}

/**
 * Haptic feedback patterns
 */
export const haptics = {
  /**
   * Light tap - for subtle interactions like hovering or focusing
   */
  light: () => {
    if (isHapticsSupported()) {
      navigator.vibrate(10) // 10ms light tap
    }
  },

  /**
   * Medium tap - for standard interactions like button clicks
   */
  medium: () => {
    if (isHapticsSupported()) {
      navigator.vibrate(20) // 20ms medium tap
    }
  },

  /**
   * Success pattern - for successful actions (copy, save, submit)
   */
  success: () => {
    if (isHapticsSupported()) {
      navigator.vibrate([10, 50, 10]) // Short-pause-short pattern
    }
  },

  /**
   * Error pattern - for errors and failures
   */
  error: () => {
    if (isHapticsSupported()) {
      navigator.vibrate([20, 100, 20, 100, 20]) // Triple buzz pattern
    }
  },

  /**
   * Selection pattern - for selecting items in a list
   */
  selection: () => {
    if (isHapticsSupported()) {
      navigator.vibrate(15) // 15ms selection tap
    }
  },

  /**
   * Impact pattern - for significant actions (swipe, drag end)
   */
  impact: () => {
    if (isHapticsSupported()) {
      navigator.vibrate(30) // 30ms impactful tap
    }
  },
}

/**
 * Stop all ongoing vibrations
 */
export function stopHaptics() {
  if (isHapticsSupported()) {
    navigator.vibrate(0)
  }
}
