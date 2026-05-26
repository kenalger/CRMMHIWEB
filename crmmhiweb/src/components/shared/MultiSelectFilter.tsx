import { useMemo, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface MultiSelectOption<T extends string | number> {
  value: T
  label: string
}

interface MultiSelectFilterProps<T extends string | number> {
  label: string
  options: MultiSelectOption<T>[]
  selected: T[]
  onChange: (next: T[]) => void
  /** Optional className applied to the trigger button. */
  triggerClassName?: string
  /** Optional width override for the popover content. */
  contentClassName?: string
}

export function MultiSelectFilter<T extends string | number>({
  label,
  options,
  selected,
  onChange,
  triggerClassName,
  contentClassName,
}: MultiSelectFilterProps<T>) {
  const [open, setOpen] = useState(false)

  const selectedSet = useMemo(() => new Set<T>(selected), [selected])
  const allSelected = options.length > 0 && options.every((opt) => selectedSet.has(opt.value))
  const hasSelection = selected.length > 0

  const summary = useMemo(() => {
    if (!hasSelection) return label
    if (selected.length === 1) {
      const opt = options.find((o) => o.value === selected[0])
      return opt?.label ?? label
    }
    return `${label} (${selected.length})`
  }, [hasSelection, label, options, selected])

  const toggle = (value: T) => {
    if (selectedSet.has(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  const toggleAll = () => {
    onChange(allSelected ? [] : options.map((o) => o.value))
  }

  const clear = () => onChange([])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'h-9 justify-between rounded-lg border-border/60 bg-background font-normal',
            hasSelection ? 'border-primary/40' : 'text-muted-foreground',
            triggerClassName,
          )}
        >
          <span className="truncate">{summary}</span>
          {hasSelection ? (
            <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] font-semibold">
              {selected.length}
            </Badge>
          ) : (
            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn('w-56 p-0', contentClassName)}
        align="start"
      >
        <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-medium text-foreground hover:text-primary transition-colors"
          >
            {allSelected ? 'Clear all' : 'Select all'}
          </button>
          {hasSelection && !allSelected && (
            <button
              type="button"
              onClick={clear}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Reset
            </button>
          )}
        </div>
        <ul className="max-h-60 overflow-auto py-1">
          {options.length === 0 && (
            <li className="px-3 py-2 text-xs text-muted-foreground">No options</li>
          )}
          {options.map((opt) => {
            const checked = selectedSet.has(opt.value)
            return (
              <li key={String(opt.value)}>
                <button
                  type="button"
                  onClick={() => toggle(opt.value)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted/60 transition-colors text-left"
                >
                  <Checkbox checked={checked} className="pointer-events-none" />
                  <span className="flex-1 truncate">{opt.label}</span>
                  {checked && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
