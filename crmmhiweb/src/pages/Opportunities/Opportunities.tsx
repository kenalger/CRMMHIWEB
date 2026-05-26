import { useEffect, useCallback, useMemo, useState } from 'react'
import { Plus, Users, User, X, UserX } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { MultiSelectFilter } from '@/components/shared/MultiSelectFilter'
import { useOpportunitiesStore, type OpportunityScope } from '@/store/useOpportunitiesStore'
import { useSalesStageStore } from '@/store/useSalesStageStore'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { useAuthStore } from '@/store/useAuthStore'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { getOpportunityColumns } from './components/OpportunityColumns'
import { NewOpportunityModal } from './components/NewOpportunityModal'
import { EditOpportunityModal } from './components/EditOpportunityModal'
import { OpportunityDetailModal } from './components/OpportunityDetailModal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

const ELEVATED_ROLES = new Set(['Admin', 'CoAdmin', 'Supervisor'])
const STATUS_OPTIONS = ['Open', 'Won', 'Lost'] as const
const RATING_OPTIONS = ['Hot', 'Warm', 'Cold'] as const

function formatPipelineTotal(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })
}

export function Opportunities() {
  const { opportunities, total, totalAmount, page, pageSize, totalPages, isLoading, fetchOpportunities } = useOpportunitiesStore()
  const { stages, fetchStages } = useSalesStageStore()
  const { members, fetchMembers } = useOrganizationStore()
  const userRole = useAuthStore((s) => s.user?.role)
  const canSeeAll = !!userRole && ELEVATED_ROLES.has(userRole)

  const [scope, setScope] = useState<OpportunityScope>('mine')
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<number[]>([])
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [ratingFilter, setRatingFilter] = useState<string[]>([])
  const [ownerFilter, setOwnerFilter] = useState<number[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [confirmStatus, setConfirmStatus] = useState<{ id: string; status: string } | null>(null)
  const [confirmRating, setConfirmRating] = useState<{ id: string; rating: string } | null>(null)
  const [confirmStage, setConfirmStage] = useState<{ id: string; salesStageId: number | null; stageName: string } | null>(null)

  // Owner filter only applies when scope === 'all'. The "mine" view is already
  // scoped to the current user server-side, so sending owner IDs there would
  // just narrow it further — and visually it's confusing.
  const filters = useMemo(
    () => ({
      search,
      stages: stageFilter,
      statuses: statusFilter,
      ratings: ratingFilter,
      ownerUserIds: scope === 'all' ? ownerFilter : undefined,
    }),
    [search, stageFilter, statusFilter, ratingFilter, ownerFilter, scope],
  )

  // If the user loses elevated access (org switch), drop them back to "My"
  // and clear the owner filter (it's only meaningful in "All").
  useEffect(() => {
    if (!canSeeAll && scope === 'all') setScope('mine')
  }, [canSeeAll, scope])

  // Clear the owner filter whenever we leave the All view.
  useEffect(() => {
    if (scope !== 'all' && ownerFilter.length > 0) setOwnerFilter([])
  }, [scope, ownerFilter])

  useEffect(() => {
    void fetchOpportunities(scope, 1, filters)
  }, [fetchOpportunities, scope, filters])

  useEffect(() => {
    void fetchStages()
  }, [fetchStages])

  // Members feed the owner-filter dropdown. Only fetched once the user has
  // elevated access — regular sellers never see the All view.
  useEffect(() => {
    if (canSeeAll) void fetchMembers()
  }, [canSeeAll, fetchMembers])

  const handleSearch = useCallback((value: string) => setSearch(value), [])

  const handlePageChange = (newPage: number) => {
    void fetchOpportunities(scope, newPage, filters)
  }

  const handlePageSizeChange = (newSize: number) => {
    void fetchOpportunities(scope, 1, filters, newSize)
  }

  const refresh = useCallback(
    (targetPage = page) => void fetchOpportunities(scope, targetPage, filters),
    [fetchOpportunities, scope, filters, page],
  )

  const handleChangeStatus = (id: string, status: string) => setConfirmStatus({ id, status })

  const handleConfirmStatus = async () => {
    if (!confirmStatus) return
    try {
      await opportunitiesService.changeStatus(confirmStatus.id, confirmStatus.status)
      toast.success(`Deal marked as ${confirmStatus.status}`)
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmStatus(null)
    }
  }

  const handleChangeRating = (id: string, rating: string) => setConfirmRating({ id, rating })

  const handleConfirmRating = async () => {
    if (!confirmRating) return
    try {
      await opportunitiesService.changeRating(confirmRating.id, confirmRating.rating)
      toast.success(`Deal rated as ${confirmRating.rating}`)
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmRating(null)
    }
  }

  const handleChangeStage = (id: string, salesStageId: number | null, stageName: string) => {
    setConfirmStage({ id, salesStageId, stageName })
  }

  const handleConfirmStage = async () => {
    if (!confirmStage) return
    try {
      await opportunitiesService.changeSalesStage(confirmStage.id, confirmStage.salesStageId)
      toast.success(`Stage changed to ${confirmStage.stageName}`)
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmStage(null)
    }
  }

  const handleClaim = async (id: string) => {
    try {
      await opportunitiesService.claim(id)
      toast.success('Deal claimed')
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleRelease = async (id: string) => {
    try {
      await opportunitiesService.release(id)
      toast.success('Deal released to org')
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const activeStages = stages.filter((s) => s.isActive)
  const stageOptions = useMemo(
    () => activeStages.map((s) => ({ value: s.id, label: s.name })),
    [activeStages],
  )
  const statusOptions = useMemo(
    () => STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
    [],
  )
  const ratingOptions = useMemo(
    () => RATING_OPTIONS.map((r) => ({ value: r, label: r })),
    [],
  )
  const ownerOptions = useMemo(
    () =>
      members
        .map((m) => ({
          value: m.userId,
          label: `${m.firstName} ${m.lastName}`.trim() || m.email,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [members],
  )

  const columns = getOpportunityColumns({
    onChangeStatus: handleChangeStatus,
    onChangeRating: handleChangeRating,
    onChangeStage: handleChangeStage,
    onEdit: (id) => setEditId(id),
    onView: (id) => setViewId(id),
    onClaim: handleClaim,
    onRelease: handleRelease,
    stages,
  })

  const hasActiveFilter =
    stageFilter.length > 0 ||
    statusFilter.length > 0 ||
    ratingFilter.length > 0 ||
    (scope === 'all' && ownerFilter.length > 0)

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader
        title="Deals"
        description="Track your sales pipeline"
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Deal
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-border p-1 bg-muted">
          <button
            onClick={() => setScope('mine')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              scope === 'mine'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="h-4 w-4" />
            My Deals
          </button>
          {canSeeAll && (
            <button
              onClick={() => setScope('all')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                scope === 'all'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="h-4 w-4" />
              All
            </button>
          )}
          {/* Released tab is available to every member — it shows the org-wide
              "claim pool" of deals that have been released by their previous
              owner (or auto-released by the inactivity rule). */}
          <button
            onClick={() => setScope('released')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              scope === 'released'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserX className="h-4 w-4" />
            Released
          </button>
        </div>

        {/* Running pipeline total — sum of Amount across the entire filtered
            scope (not just the current page). Reflects the active tab + every
            applied filter. */}
        <div
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5"
          aria-live="polite"
        >
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Pipeline
          </span>
          <span className="text-sm font-semibold tabular-nums">
            {formatPipelineTotal(totalAmount)}
          </span>
          <span className="text-xs text-muted-foreground">
            · {total} {total === 1 ? 'deal' : 'deals'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchBar placeholder="Search deals..." onSearch={handleSearch} />

        <MultiSelectFilter
          label="Sales Stage"
          options={stageOptions}
          selected={stageFilter}
          onChange={setStageFilter}
          triggerClassName="min-w-[160px]"
        />

        <MultiSelectFilter
          label="Status"
          options={statusOptions}
          selected={statusFilter}
          onChange={setStatusFilter}
          triggerClassName="min-w-[140px]"
        />

        <MultiSelectFilter
          label="Rating"
          options={ratingOptions}
          selected={ratingFilter}
          onChange={setRatingFilter}
          triggerClassName="min-w-[140px]"
        />

        {scope === 'all' && (
          <MultiSelectFilter
            label="Sales Owner"
            options={ownerOptions}
            selected={ownerFilter}
            onChange={setOwnerFilter}
            triggerClassName="min-w-[180px]"
          />
        )}

        {hasActiveFilter && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2 text-muted-foreground"
            onClick={() => {
              setStageFilter([])
              setStatusFilter([])
              setRatingFilter([])
              setOwnerFilter([])
            }}
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={opportunities}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
      <NewOpportunityModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => refresh()}
      />
      <EditOpportunityModal
        open={!!editId}
        onOpenChange={(open) => { if (!open) setEditId(null) }}
        opportunityId={editId ?? ''}
        onSuccess={() => refresh()}
      />
      <OpportunityDetailModal
        open={!!viewId}
        onOpenChange={(open) => { if (!open) setViewId(null) }}
        opportunityId={viewId ?? ''}
        onSuccess={() => refresh()}
      />
      <ConfirmDialog
        open={confirmStatus !== null}
        onOpenChange={(open) => { if (!open) setConfirmStatus(null) }}
        title="Change Deal Status"
        description="Are you sure you want to change this deal's status?"
        confirmLabel="Change Status"
        variant="default"
        onConfirm={handleConfirmStatus}
      />
      <ConfirmDialog
        open={confirmRating !== null}
        onOpenChange={(open) => { if (!open) setConfirmRating(null) }}
        title="Change Deal Rating"
        description={`Mark this deal as ${confirmRating?.rating ?? ''}?`}
        confirmLabel="Change Rating"
        variant="default"
        onConfirm={handleConfirmRating}
      />
      <ConfirmDialog
        open={confirmStage !== null}
        onOpenChange={(open) => { if (!open) setConfirmStage(null) }}
        title="Change Sales Stage"
        description={`Move this deal to "${confirmStage?.stageName ?? ''}"?`}
        confirmLabel="Change Stage"
        variant="default"
        onConfirm={handleConfirmStage}
      />
    </div>
  )
}
