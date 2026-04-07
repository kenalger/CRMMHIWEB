import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface SearchBarProps {
  placeholder?: string
  onSearch: (value: string) => void
  debounceMs?: number
}

export function SearchBar({ placeholder = 'Search...', onSearch, debounceMs = 400 }: SearchBarProps) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value), debounceMs)
    return () => clearTimeout(timer)
  }, [value, debounceMs, onSearch])

  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="pl-9 bg-background border-border/60 focus-visible:border-primary/50 h-9 rounded-lg"
      />
    </div>
  )
}
