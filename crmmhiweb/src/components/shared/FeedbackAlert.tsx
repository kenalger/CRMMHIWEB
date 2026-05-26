import * as React from 'react'
import {
  CheckCircle2,
  AlertTriangle,
  OctagonX,
  Info,
  X,
  RotateCw,
} from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const feedbackAlertVariants = cva(
  'relative flex items-start gap-3 rounded-lg border p-4 shadow-sm transition-all duration-200 ease-out animate-in fade-in slide-in-from-top-1',
  {
    variants: {
      variant: {
        success:
          'border-emerald-500/30 bg-emerald-500/5 text-foreground [&>[data-slot=icon]]:text-emerald-600 dark:[&>[data-slot=icon]]:text-emerald-400',
        error:
          'border-destructive/30 bg-destructive/5 text-foreground [&>[data-slot=icon]]:text-destructive',
        warning:
          'border-amber-500/30 bg-amber-500/5 text-foreground [&>[data-slot=icon]]:text-amber-600 dark:[&>[data-slot=icon]]:text-amber-400',
        info: 'border-border bg-muted/50 text-foreground [&>[data-slot=icon]]:text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
)

const iconMap = {
  success: CheckCircle2,
  error: OctagonX,
  warning: AlertTriangle,
  info: Info,
} as const

export interface FeedbackAlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof feedbackAlertVariants> {
  title: React.ReactNode
  description?: React.ReactNode
  onRetry?: () => void
  retryLabel?: string
  onDismiss?: () => void
}

export const FeedbackAlert = React.forwardRef<HTMLDivElement, FeedbackAlertProps>(
  (
    {
      className,
      variant = 'info',
      title,
      description,
      onRetry,
      retryLabel = 'Retry',
      onDismiss,
      ...props
    },
    ref,
  ) => {
    const Icon = iconMap[variant ?? 'info']

    return (
      <div
        ref={ref}
        role={variant === 'error' ? 'alert' : 'status'}
        aria-live={variant === 'error' ? 'assertive' : 'polite'}
        className={cn(feedbackAlertVariants({ variant }), className)}
        {...props}
      >
        <Icon
          data-slot="icon"
          className="h-5 w-5 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="text-sm font-semibold leading-tight text-foreground">
            {title}
          </div>
          {description && (
            <div className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </div>
          )}
          {onRetry && (
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="h-8 gap-1.5"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                {retryLabel}
              </Button>
            </div>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    )
  },
)
FeedbackAlert.displayName = 'FeedbackAlert'
