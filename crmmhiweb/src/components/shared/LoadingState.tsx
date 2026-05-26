import { cn } from '@/lib/utils'

interface LoadingStateProps {
  className?: string
  /** Visual layout. `card` = title + paragraph, `list` = repeated rows, `table` = header + rows. */
  variant?: 'card' | 'list' | 'table'
  /** Number of repeated rows (for `list` and `table` variants). */
  rows?: number
  /** Optional accessible label announced to screen readers. */
  label?: string
}

function ShimmerBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'palette-shimmer rounded-md bg-muted',
        className,
      )}
    />
  )
}

export function LoadingState({
  className,
  variant = 'card',
  rows = 4,
  label = 'Loading…',
}: LoadingStateProps) {
  const rowList = Array.from({ length: rows })

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'rounded-xl border border-border bg-card p-5 shadow-sm',
        className,
      )}
    >
      <span className="sr-only">{label}</span>

      {variant === 'card' && (
        <div className="space-y-3">
          <ShimmerBar className="h-5 w-1/3" />
          <ShimmerBar className="h-3.5 w-full" />
          <ShimmerBar className="h-3.5 w-5/6" />
          <ShimmerBar className="h-3.5 w-2/3" />
        </div>
      )}

      {variant === 'list' && (
        <div className="space-y-3">
          {rowList.map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <ShimmerBar className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <ShimmerBar className="h-3.5 w-1/3" />
                <ShimmerBar className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {variant === 'table' && (
        <div className="space-y-3">
          <div className="flex gap-3 border-b border-border pb-3">
            <ShimmerBar className="h-3.5 w-1/4" />
            <ShimmerBar className="h-3.5 w-1/4" />
            <ShimmerBar className="h-3.5 w-1/4" />
            <ShimmerBar className="h-3.5 w-1/4" />
          </div>
          {rowList.map((_, i) => (
            <div key={i} className="flex gap-3">
              <ShimmerBar className="h-4 w-1/4" />
              <ShimmerBar className="h-4 w-1/4" />
              <ShimmerBar className="h-4 w-1/4" />
              <ShimmerBar className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
