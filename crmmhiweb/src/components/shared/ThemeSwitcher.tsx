import { Check, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'
import { THEMES, useThemeStore, type ThemeName } from '@/store/useThemeStore'

interface ThemeSwitcherProps {
  className?: string
  /** Compact grid with smaller swatches for dense surfaces (e.g. dropdowns). */
  compact?: boolean
}

export function ThemeSwitcher({ className, compact = false }: ThemeSwitcherProps) {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <div className={cn('grid gap-3', compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2', className)}>
      {THEMES.map((opt) => {
        const active = theme === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id as ThemeName)}
            aria-pressed={active}
            className={cn(
              'group relative flex items-center gap-3 rounded-lg border p-3 text-left transition-colors',
              active
                ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                : 'hover:bg-accent cursor-pointer',
            )}
          >
            <div
              className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border shadow-sm"
              aria-hidden="true"
            >
              <div className="h-1/2 w-full" style={{ backgroundColor: opt.swatch.background }} />
              <div className="h-1/2 w-full" style={{ backgroundColor: opt.swatch.primary }} />
            </div>
            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold truncate">{opt.label}</span>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-xs text-primary">
                      <Check className="h-3 w-3" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{opt.description}</p>
              </div>
            )}
            {compact && (
              <span className="text-xs font-medium truncate">{opt.label}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function ThemeSwitcherHeading() {
  return (
    <div className="flex items-center gap-2">
      <Palette className="h-4 w-4 text-primary" />
      <span className="text-base font-semibold">Appearance</span>
    </div>
  )
}
