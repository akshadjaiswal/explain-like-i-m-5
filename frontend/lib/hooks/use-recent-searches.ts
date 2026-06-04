/**
 * Hook for managing recent searches in localStorage
 * Stores last 10 searches for quick access
 */

'use client'

import { useState, useEffect } from 'react'

const MAX_RECENT = 10
const STORAGE_KEY = 'explainlevels-recent-searches'

export function useRecentSearches() {
  const [recent, setRecent] = useState<string[]>([])

  useEffect(() => {
    // Load recent searches from localStorage on mount
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          const safe = parsed
            .filter((item): item is string => typeof item === 'string' && item.length <= 200)
            .slice(0, MAX_RECENT)
          setRecent(safe)
        }
      } catch (error) {
        console.error('Failed to parse recent searches:', error)
        setRecent([])
      }
    }
  }, [])

  const addSearch = (query: string) => {
    const trimmed = query.trim()
    if (!trimmed) return

    // Add to front, remove duplicates, limit to MAX_RECENT
    const updated = [trimmed, ...recent.filter(q => q !== trimmed)].slice(0, MAX_RECENT)
    setRecent(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const clearRecent = () => {
    setRecent([])
    localStorage.removeItem(STORAGE_KEY)
  }

  return { recent, addSearch, clearRecent }
}
