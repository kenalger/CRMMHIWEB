import { cn } from '@/lib/utils'

type StatusStyle = {
  className: string
}

const statusStyleMap: Record<string, StatusStyle> = {
  // Positive / active
  Active: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  active: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  Open: { className: 'bg-blue-100 text-blue-700 border-blue-200' },
  open: { className: 'bg-blue-100 text-blue-700 border-blue-200' },
  Won: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  won: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  Completed: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  completed: { className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  // Neutral / secondary
  Inactive: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  inactive: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  Closed: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  closed: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  Low: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  low: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  Cold: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  cold: { className: 'bg-slate-100 text-slate-600 border-slate-200' },
  // Warning / in-progress
  Pending: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  pending: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  InProgress: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  'In Progress': { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  Medium: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  medium: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  Warm: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  warm: { className: 'bg-amber-100 text-amber-700 border-amber-200' },
  // Negative / urgent
  Lost: { className: 'bg-red-100 text-red-700 border-red-200' },
  lost: { className: 'bg-red-100 text-red-700 border-red-200' },
  High: { className: 'bg-red-100 text-red-700 border-red-200' },
  high: { className: 'bg-red-100 text-red-700 border-red-200' },
  Hot: { className: 'bg-red-100 text-red-700 border-red-200' },
  hot: { className: 'bg-red-100 text-red-700 border-red-200' },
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
