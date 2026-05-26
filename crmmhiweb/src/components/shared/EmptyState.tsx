import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
  /** Render inside a bordered card. Defaults to true. */
  bordered?: boolean
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  bordered = true,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'relative isolate overflow-hidden flex flex-col items-center justify-center text-center px-6 py-16',
        bordered && 'rounded-xl border border-border bg-card shadow-sm',
        className,
      )}
    >
      <span aria-hidden="true" className="palette-blob palette-blob-teal -top-16 -left-16 h-48 w-48" />
      <span aria-hidden="true" className="palette-blob palette-blob-green -bottom-20 -right-12 h-44 w-44" />

      {icon && (
        <div className="relative w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-5 text-muted-foreground">
          {icon}
        </div>
      )}
      <h3 className="relative font-semibold text-base text-foreground">{title}</h3>
      {description && (
        <p className="relative text-sm text-muted-foreground mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  )
}
