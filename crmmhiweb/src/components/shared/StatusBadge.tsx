import { cn } from '@/lib/utils'

type StatusStyle = {
  className: string
}

const POSITIVE = 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
const INFO = 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/30'
const NEUTRAL = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-400/30'
const WARN = 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30'
const DANGER = 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/30'

const statusStyleMap: Record<string, StatusStyle> = {
  // Positive / active
  Active: { className: POSITIVE },
  active: { className: POSITIVE },
  Open: { className: INFO },
  open: { className: INFO },
  Won: { className: POSITIVE },
  won: { className: POSITIVE },
  Completed: { className: POSITIVE },
  completed: { className: POSITIVE },
  // Neutral / secondary
  Inactive: { className: NEUTRAL },
  inactive: { className: NEUTRAL },
  Closed: { className: NEUTRAL },
  closed: { className: NEUTRAL },
  Low: { className: NEUTRAL },
  low: { className: NEUTRAL },
  Cold: { className: NEUTRAL },
  cold: { className: NEUTRAL },
  // Warning / in-progress
  Pending: { className: WARN },
  pending: { className: WARN },
  InProgress: { className: WARN },
  'In Progress': { className: WARN },
  Medium: { className: WARN },
  medium: { className: WARN },
  Warm: { className: WARN },
  warm: { className: WARN },
  // Negative / urgent
  Lost: { className: DANGER },
  lost: { className: DANGER },
  High: { className: DANGER },
  high: { className: DANGER },
  Hot: { className: DANGER },
  hot: { className: DANGER },
}

interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyleMap[status]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        style?.className ?? 'bg-muted text-muted-foreground border-border'
      )}
    >
      {status}
    </span>
  )
}
