/**
 * Search bar with autocomplete for topics
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Clock } from "lucide-react";
import { createSlug } from "@/lib/utils/slugify";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useRecentSearches } from "@/lib/hooks/use-recent-searches";
import { toast } from "sonner";
import { haptics } from "@/lib/utils/haptics";

interface SearchBarProps {
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

export function SearchBar({
  placeholder = "Search any topic... (e.g., Quantum Physics)",
  autoFocus = false,
  className,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const { recent, addSearch } = useRecentSearches();

  // Debounce the search query to avoid firing on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [query]);

  const { data: suggestions, isLoading, error: searchError } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery || debouncedQuery.trim().length < 2) return [];

      try {
        const res = await fetch(`/api/topics/search?q=${encodeURIComponent(debouncedQuery)}`);

        if (!res.ok) {
          throw new Error(`Search failed: ${res.status}`);
        }

        const data = await res.json();
        return data.topics || [];
      } catch (err) {
        console.error('Search error:', err);
        toast.error('Search failed', {
          description: 'Could not fetch suggestions. Please try again.',
          duration: 4000,
        });
        throw err;
      }
    },
    enabled: debouncedQuery.trim().length >= 2,
    retry: 1, // Retry once on failure
  });

  const handleSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;

    // Save to recent searches
    addSearch(searchTerm);

    // Immediate visual feedback
    setIsSearching(true);
    setShowSuggestions(false);
    setQuery(searchTerm); // Keep the search term visible

    const slug = createSlug(searchTerm);

    // Add slight delay for visual feedback before navigation
    setTimeout(() => {
      router.push(`/explain/${slug}`);
    }, 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleSuggestionClick = (title: string) => {
    haptics.selection() // Haptic feedback on selection
    setQuery(title);
    handleSearch(title);
  };

  // Keyboard navigation handler
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;

    const allSuggestions = [...(query.length === 0 ? recent.slice(0, 5) : []), ...(suggestions || [])];
    if (allSuggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        haptics.light() // Subtle haptic on navigation
        setHighlightedIndex(prev =>
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        haptics.light() // Subtle haptic on navigation
        setHighlightedIndex(prev =>
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        if (highlightedIndex >= 0 && highlightedIndex < allSuggestions.length) {
          e.preventDefault();
          const selected = allSuggestions[highlightedIndex];
          const title = typeof selected === 'string' ? selected : selected.title;
          handleSuggestionClick(title);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setShowSuggestions(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  useEffect(() => {
    if (debouncedQuery.trim().length >= 2 && suggestions && suggestions.length > 0) {
      setShowSuggestions(true);
      setHighlightedIndex(-1); // Reset highlight when suggestions change
    } else if (debouncedQuery.trim().length === 0 && recent.length > 0) {
      // Show recent searches when input is empty and focused
      setShowSuggestions(false); // Will be shown on focus
    } else {
      setShowSuggestions(false);
    }
  }, [debouncedQuery, suggestions, recent]);

  return (
    <div className={cn("relative w-full", className)}>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (query.trim().length >= 2 && suggestions && suggestions.length > 0) {
                setShowSuggestions(true);
              } else if (query.trim().length === 0 && recent.length > 0) {
                setShowSuggestions(true);
              }
            }}
            onBlur={() => {
              setTimeout(() => {
                setShowSuggestions(false);
                setHighlightedIndex(-1);
              }, 200);
            }}
            autoFocus={autoFocus}
            disabled={isSearching}
            className={cn(
              "pl-10 font-sans max-w-full w-full",
              // Loading state: border glow with pulse animation
              isLoading && "ring-2 ring-primary/30 animate-pulse"
            )}
            role="combobox"
            aria-expanded={showSuggestions}
            aria-controls="search-suggestions"
            aria-activedescendant={
              highlightedIndex >= 0 ? `suggestion-${highlightedIndex}` : undefined
            }
          />
        </div>
        <Button type="submit" disabled={!query.trim() || isSearching}>
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Explain"
          )}
        </Button>
      </form>

      {/* Autocomplete suggestions with recent searches */}
      {showSuggestions && (
        <Card
          id="search-suggestions"
          role="listbox"
          className={cn(
            "absolute top-full left-0 right-0 mt-2",
            "max-h-[300px] overflow-y-auto",
            // Enhanced visibility: solid background + stronger border + prominent shadow
            "bg-white dark:bg-slate-800",
            "border-2 border-border",
            "shadow-2xl",
            "backdrop-blur-sm ring-1 ring-black/5",
            "rounded-lg",
            "max-w-full w-full", // Prevent horizontal overflow on mobile
            "z-50 p-2"
          )}
        >
          <div className="space-y-1">
            {/* Recent searches (shown when query is empty) */}
            {query.trim().length === 0 && recent.length > 0 && (
              <>
                <div className="px-3 py-2 text-xs font-medium text-muted-foreground">
                  Recent Searches
                </div>
                {recent.slice(0, 5).map((term, idx) => (
                  <button
                    key={`recent-${idx}`}
                    id={`suggestion-${idx}`}
                    role="option"
                    aria-selected={idx === highlightedIndex}
                    onClick={() => handleSuggestionClick(term)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md transition-colors text-sm",
                      "flex items-center gap-2",
                      idx === highlightedIndex ? "bg-primary/10" : "hover:bg-accent"
                    )}
                  >
                    <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    <span className="truncate">{term}</span>
                  </button>
                ))}
              </>
            )}

            {/* Search suggestions */}
            {suggestions && suggestions.length > 0 && (
              <>
                {query.trim().length === 0 && recent.length > 0 && (
                  <div className="border-t my-2"></div>
                )}
                {query.trim().length > 0 && (
                  <div className="px-3 py-2 text-xs font-medium text-muted-foreground">
                    Suggestions
                  </div>
                )}
                {suggestions.map((topic: any, idx: number) => {
                  const suggestionIndex = query.trim().length === 0 ? idx + recent.slice(0, 5).length : idx;
                  return (
                    <button
                      key={topic.id}
                      id={`suggestion-${suggestionIndex}`}
                      role="option"
                      aria-selected={suggestionIndex === highlightedIndex}
                      onClick={() => handleSuggestionClick(topic.title)}
                      onMouseEnter={() => setHighlightedIndex(suggestionIndex)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-md transition-colors text-sm",
                        suggestionIndex === highlightedIndex ? "bg-primary/10" : "hover:bg-accent"
                      )}
                    >
                      <div className="font-medium truncate">{topic.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {topic.viewCount} views
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </Card>
      )}

      {/* Loading indicator */}
      {isLoading && debouncedQuery.trim().length >= 2 && (
        <Card className="absolute z-50 w-full mt-2 p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Searching...
          </div>
        </Card>
      )}
    </div>
  );
}
