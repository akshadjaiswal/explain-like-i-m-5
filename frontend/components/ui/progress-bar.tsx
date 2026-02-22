import { cn } from "@/lib/utils"

interface ProgressBarProps {
  progress: number // 0-100
  label?: string
  className?: string
}

export function ProgressBar({
  progress,
  label = "Loading...",
  className,
}: ProgressBarProps) {
  // Clamp progress between 0 and 100
  const clampedProgress = Math.min(100, Math.max(0, progress))

  return (
    <div className={cn("w-full space-y-3", className)}>
      {/* Enhanced header with larger percentage badge */}
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-foreground">
          {label}
        </span>

        {/* Prominent percentage badge */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
            <span className="text-base font-bold text-primary tabular-nums">
              {Math.round(clampedProgress)}%
            </span>
          </div>
        </div>
      </div>

      {/* Taller, more visible progress track */}
      <div className="h-3 w-full rounded-full bg-muted border border-border overflow-hidden">
        {/* Progress fill with gradient */}
        <div
          className={cn(
            "h-full transition-all duration-300 ease-out",
            "bg-gradient-to-r from-primary to-primary/80",
            "relative overflow-hidden",
            clampedProgress < 90 && "animate-pulse"  // Pulse only while loading
          )}
          style={{ width: `${clampedProgress}%` }}
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          {/* Shimmer effect for active progress */}
          {clampedProgress > 0 && clampedProgress < 100 && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          )}
        </div>
      </div>
    </div>
  )
}
