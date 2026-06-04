/**
 * Application constants and configuration
 */

export const COMPLEXITY_LEVELS = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  EXPERT: "expert",
} as const;

export type ComplexityLevel =
  (typeof COMPLEXITY_LEVELS)[keyof typeof COMPLEXITY_LEVELS];

export const LEVEL_COLORS = {
  [COMPLEXITY_LEVELS.BEGINNER]: "rgb(var(--level-beginner))",
  [COMPLEXITY_LEVELS.INTERMEDIATE]: "rgb(var(--level-intermediate))",
  [COMPLEXITY_LEVELS.ADVANCED]: "rgb(var(--level-advanced))",
  [COMPLEXITY_LEVELS.EXPERT]: "rgb(var(--level-expert))",
} as const;

export const LEVEL_LABELS = {
  [COMPLEXITY_LEVELS.BEGINNER]: "Beginner",
  [COMPLEXITY_LEVELS.INTERMEDIATE]: "Intermediate",
  [COMPLEXITY_LEVELS.ADVANCED]: "Advanced",
  [COMPLEXITY_LEVELS.EXPERT]: "Expert",
} as const;

export const LEVEL_DESCRIPTIONS = {
  [COMPLEXITY_LEVELS.BEGINNER]: "Like explaining to a 5-year-old",
  [COMPLEXITY_LEVELS.INTERMEDIATE]: "High school level understanding",
  [COMPLEXITY_LEVELS.ADVANCED]: "College/undergraduate depth",
  [COMPLEXITY_LEVELS.EXPERT]: "Graduate/PhD level detail",
} as const;

// Per-level token limits — higher levels need more tokens for complete explanations
export const LEVEL_MAX_TOKENS = {
  [COMPLEXITY_LEVELS.BEGINNER]: 800,
  [COMPLEXITY_LEVELS.INTERMEDIATE]: 1200,
  [COMPLEXITY_LEVELS.ADVANCED]: 1800,
  [COMPLEXITY_LEVELS.EXPERT]: 2500,
} as const;

// Per-level temperatures — beginner needs creative analogies, expert needs precision
export const LEVEL_TEMPERATURES = {
  [COMPLEXITY_LEVELS.BEGINNER]: 0.8,
  [COMPLEXITY_LEVELS.INTERMEDIATE]: 0.6,
  [COMPLEXITY_LEVELS.ADVANCED]: 0.4,
  [COMPLEXITY_LEVELS.EXPERT]: 0.2,
} as const;

// Minimum word counts for truncation detection
export const LEVEL_MIN_WORDS = {
  [COMPLEXITY_LEVELS.BEGINNER]: 100,
  [COMPLEXITY_LEVELS.INTERMEDIATE]: 200,
  [COMPLEXITY_LEVELS.ADVANCED]: 350,
  [COMPLEXITY_LEVELS.EXPERT]: 500,
} as const;

// Groq API configuration (PRIMARY PROVIDER)
export const GROQ_CONFIG = {
  MODEL: "openai/gpt-oss-20b",    // Meta Llama 3.1 70B - Fast and reliable
  TEMPERATURE: 0.6,               // Default fallback; use LEVEL_TEMPERATURES per-level
  MAX_TOKENS: 800,                // Default fallback; use LEVEL_MAX_TOKENS per-level
} as const;

// Gemini API configuration (FALLBACK PROVIDER)
export const GEMINI_CONFIG = {
  MODELS: [
    "gemini-2.0-flash-exp",      // Fastest, experimental (first fallback)
    "gemini-2.5-flash",          // Higher quota, production-ready (second fallback)
  ],
  TEMPERATURES: {
    [COMPLEXITY_LEVELS.BEGINNER]: 0.8,
    [COMPLEXITY_LEVELS.INTERMEDIATE]: 0.6,
    [COMPLEXITY_LEVELS.ADVANCED]: 0.4,
    [COMPLEXITY_LEVELS.EXPERT]: 0.2,
  },
  MAX_TOKENS: 800,                // Default fallback; use LEVEL_MAX_TOKENS per-level
  API_BASE: "https://generativelanguage.googleapis.com/v1beta/models",
} as const;

// Cache configuration
export const CACHE_CONFIG = {
  TTL_DAYS: 30,
  REFRESH_AFTER_DAYS: 7,
} as const;

// App configuration
export const APP_CONFIG = {
  NAME: "ExplainLevels",
  DESCRIPTION: "Understand any topic at your level",
  URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
} as const;

// UI configuration
export const UI_CONFIG = {
  TRENDING_TOPICS_LIMIT: 12,
  RECENT_TOPICS_LIMIT: 5,
  SEARCH_DEBOUNCE_MS: 300,
} as const;

// Typography scale
export const TYPOGRAPHY = {
  display: { size: 'text-6xl', weight: 'font-bold', leading: 'leading-tight' },
  h1: { size: 'text-4xl lg:text-5xl', weight: 'font-bold', leading: 'leading-tight' },
  h2: { size: 'text-3xl lg:text-4xl', weight: 'font-bold', leading: 'leading-snug' },
  h3: { size: 'text-2xl lg:text-3xl', weight: 'font-semibold', leading: 'leading-snug' },
  body: { size: 'text-base', weight: 'font-normal', leading: 'leading-relaxed' },
  small: { size: 'text-sm', weight: 'font-normal', leading: 'leading-normal' },
} as const;

// Spacing scale
export const SPACING = {
  section: { mobile: 'py-8 px-4', desktop: 'py-16 px-6' },
  card: { mobile: 'p-4', desktop: 'p-6' },
  gap: { small: 'gap-2', medium: 'gap-4', large: 'gap-6' },
} as const;

// Animation timings
export const ANIMATION = {
  duration: {
    instant: 0,
    fast: 150,
    normal: 300,
    slow: 500,
  },
  stagger: {
    beginner: 0,
    intermediate: 200,
    advanced: 400,
    expert: 600,
  },
  typewriter: {
    fastChunk: 16,
    normalChunk: 24,
    slowChunk: 32,
  },
} as const;

// Layout
export const LAYOUT = {
  scrollAreaHeight: {
    mobile: 'h-[300px]',
    tablet: 'sm:h-[350px]',
    desktop: 'md:h-[400px]',
    full: 'h-[300px] sm:h-[350px] md:h-[400px]',
  },
  containerMaxWidth: {
    small: 'max-w-4xl',
    medium: 'max-w-6xl',
    large: 'max-w-7xl',
  },
} as const;

// Reading speed for reading-time estimate
export const READING_SPEED_WPM = 200;
