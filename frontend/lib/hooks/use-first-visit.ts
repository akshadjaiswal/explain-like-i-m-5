/**
 * Hook to track first-time visitor status using localStorage
 * Used for showing hints and onboarding elements only once
 */

'use client'

import { useState, useEffect, useCallback } from 'react'

export function useFirstVisit(key: string) {
  const [isFirstVisit, setIsFirstVisit] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Check localStorage to see if user has visited before
    try {
      const visited = localStorage.getItem(key)
      setIsFirstVisit(visited !== 'true')
      setIsLoaded(true)
    } catch (error) {
      // If localStorage is not available (privacy mode, etc.), treat as first visit
      console.warn('localStorage not available:', error)
      setIsFirstVisit(true)
      setIsLoaded(true)
    }
  }, [key])

  const markVisited = useCallback(() => {
    try {
      localStorage.setItem(key, 'true')
      setIsFirstVisit(false)
    } catch (error) {
      console.warn('Could not mark as visited:', error)
    }
  }, [key])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(key)
      setIsFirstVisit(true)
    } catch (error) {
      console.warn('Could not reset first visit:', error)
    }
  }, [key])

  return {
    isFirstVisit,
    isLoaded,
    markVisited,
    reset,
  }
}
