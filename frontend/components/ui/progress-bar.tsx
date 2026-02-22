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
    <div className={cn("w-full space-y-2", className)}>
      {/* Label and percentage */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-primary font-mono font-semibold tabular-nums">
          {Math.round(clampedProgress)}%
        </span>
      </div>

      {/* Progress track */}
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        {/* Progress fill */}
        <div
          className="h-full bg-primary transition-all duration-300 ease-out animate-pulse"
          style={{ width: `${clampedProgress}%` }}
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        />
      </div>
    </div>
  )
}
