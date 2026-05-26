import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronRight, Loader2, LogOut, Plus, Search, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/store/useAuthStore'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import { cn } from '@/lib/utils'
import type { UserOrganization } from '@/types/organization.types'

function getOrgInitial(name: string) {
  return name.charAt(0).toUpperCase()
}

interface OrgRowProps {
  org: UserOrganization
  selected: boolean
  switching: boolean
  disabled: boolean
  onSelect: () => void
  onContinue: () => void
}

function OrgRow({ org, selected, switching, disabled, onSelect, onContinue }: OrgRowProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      disabled={disabled}
      onClick={onSelect}
      onDoubleClick={onContinue}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        selected
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-muted',
        disabled && !switching && 'pointer-events-none opacity-40',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-base font-semibold tracking-tight',
          selected
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-muted text-foreground ring-1 ring-inset ring-border',
        )}
      >
        {getOrgInitial(org.name)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold tracking-tight text-foreground">
          {org.name}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className={cn(
              'inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium',
              selected
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground',
            )}
          >
            {org.role}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3 w-3" />
            {org.memberCount} {org.memberCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      </div>

      <span className="flex shrink-0 items-center">
        {switching ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : selected ? (
          <span
            aria-hidden="true"
            className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        ) : (
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
          />
        )}
      </span>
    </button>
  )
}

export function SelectOrganization() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const organizations = useAuthStore((s) => s.organizations)
  const selectOrganization = useAuthStore((s) => s.selectOrganization)
  const logout = useAuthStore((s) => s.logout)

  const [switchingId, setSwitchingId] = useState<number | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(
    user?.organizationId ?? organizations[0]?.id ?? null,
  )
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return organizations
    return organizations.filter((o) => o.name.toLowerCase().includes(q))
  }, [organizations, query])

  const selected = useMemo(
    () => organizations.find((o) => o.id === selectedId) ?? null,
    [organizations, selectedId],
  )

  const handleContinue = async (orgId: number | null) => {
    if (!orgId || switchingId !== null) return
    setSwitchingId(orgId)
    try {
      await selectOrganization(orgId)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSwitchingId(null)
    }
  }

  const continueLabel = selected?.name?.split(',')[0] ?? 'organization'
  const isMac =
    typeof navigator !== 'undefined' && navigator.platform.toLowerCase().includes('mac')

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        {/* Heading */}
        <div className="text-center">
          <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
          </h1>
          <p className="mt-1.5 text-[14.5px] text-muted-foreground">
            Select an organization to continue.
          </p>
        </div>

        {/* Search */}
        <div className="relative mt-8">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-muted-foreground"
          />
          <Input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations..."
            className="pl-9 pr-16"
          />
          <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 gap-1">
            <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
              {isMac ? '⌘' : 'Ctrl'}
            </kbd>
            <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
              K
            </kbd>
          </div>
        </div>

        {/* Org list */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-1 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span>Organizations</span>
            <span>
              {filtered.length} of {organizations.length}
            </span>
          </div>

          <div
            role="listbox"
            className="grid max-h-[360px] gap-0.5 overflow-y-auto pr-1"
          >
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-9 text-center text-sm text-muted-foreground">
                No organizations match &ldquo;{query}&rdquo;
              </div>
            ) : (
              filtered.map((org) => (
                <OrgRow
                  key={org.id}
                  org={org}
                  selected={org.id === selectedId}
                  switching={switchingId === org.id}
                  disabled={switchingId !== null && switchingId !== org.id}
                  onSelect={() => setSelectedId(org.id)}
                  onContinue={() => handleContinue(org.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 grid gap-2.5">
          <Button
            type="button"
            onClick={() => handleContinue(selectedId)}
            disabled={!selected || switchingId !== null}
            className="h-11 w-full gap-2 text-sm font-semibold"
          >
            {switchingId !== null ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Switching...
              </>
            ) : (
              <>
                Continue to {continueLabel}
                <ChevronRight className="h-4 w-4" strokeWidth={2.25} />
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(ROUTES.ADD_ORG)}
            disabled={switchingId !== null}
            className="h-11 w-full gap-2 text-sm font-medium"
          >
            <Plus className="h-[15px] w-[15px]" />
            Join or Create Organization
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={logout}
            disabled={switchingId !== null}
            className="mx-auto mt-1 gap-1.5 text-muted-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  )
}
