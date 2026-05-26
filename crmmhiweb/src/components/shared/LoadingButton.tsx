import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button, type ButtonProps } from '@/components/ui/button'

export interface LoadingButtonProps extends ButtonProps {
  /** When true the button is disabled and shows a spinner in front of the label. */
  loading?: boolean
  /** Label shown while loading. Defaults to the button's children. */
  loadingText?: React.ReactNode
}

/**
 * Drop-in replacement for <Button> that renders a spinner + optional label
 * while `loading` is true. Use for any create / edit / disable / delete
 * transaction so the user always sees progress feedback.
 */
export const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ loading = false, loadingText, disabled, children, className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        disabled={disabled || loading}
        className={cn(className)}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>{loading && loadingText ? loadingText : children}</span>
      </Button>
    )
  },
)
LoadingButton.displayName = 'LoadingButton'
