import { useEffect, useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { useOpportunitiesStore } from '@/store/useOpportunitiesStore'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { getOpportunityColumns } from './components/OpportunityColumns'
import { NewOpportunityModal } from './components/NewOpportunityModal'
import { EditOpportunityModal } from './components/EditOpportunityModal'
import { OpportunityDetailModal } from './components/OpportunityDetailModal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

export function Opportunities() {
  const { opportunities, total, page, totalPages, isLoading, fetchOpportunities } = useOpportunitiesStore()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [confirmStatus, setConfirmStatus] = useState<{ id: string; status: string } | null>(null)
  const [confirmRating, setConfirmRating] = useState<{ id: string; rating: string } | null>(null)

  useEffect(() => {
    void fetchOpportunities(1, search)
  }, [fetchOpportunities, search])

  const handleSearch = useCallback((value: string) => setSearch(value), [])

  const handlePageChange = (newPage: number) => {
    void fetchOpportunities(newPage, search)
  }

  const handleChangeStatus = (id: string, status: string) => {
    setConfirmStatus({ id, status })
  }

  const handleConfirmStatus = async () => {
    if (!confirmStatus) return
    try {
      await opportunitiesService.changeStatus(confirmStatus.id, confirmStatus.status)
      toast.success(`Opportunity marked as ${confirmStatus.status}`)
      void fetchOpportunities(page, search)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmStatus(null)
    }
  }

  const handleChangeRating = (id: string, rating: string) => {
    setConfirmRating({ id, rating })
  }

  const handleConfirmRating = async () => {
    if (!confirmRating) return
    try {
      await opportunitiesService.changeRating(confirmRating.id, confirmRating.rating)
      toast.success(`Opportunity rated as ${confirmRating.rating}`)
      void fetchOpportunities(page, search)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmRating(null)
    }
  }

  const columns = getOpportunityColumns({
    onChangeStatus: handleChangeStatus,
    onChangeRating: handleChangeRating,
    onEdit: (id) => setEditId(id),
    onView: (id) => setViewId(id),
  })

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader
        title="Opportunities"
        description="Track your sales pipeline"
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Opportunity
          </Button>
        }
      />
      <SearchBar placeholder="Search opportunities..." onSearch={handleSearch} />
      <DataTable
        columns={columns}
        data={opportunities}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={handlePageChange}
      />
      <NewOpportunityModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => void fetchOpportunities(page, search)}
      />
      <EditOpportunityModal
        open={!!editId}
        onOpenChange={(open) => { if (!open) setEditId(null) }}
        opportunityId={editId ?? ''}
        onSuccess={() => void fetchOpportunities(page, search)}
      />
      <OpportunityDetailModal
        open={!!viewId}
        onOpenChange={(open) => { if (!open) setViewId(null) }}
        opportunityId={viewId ?? ''}
        onSuccess={() => void fetchOpportunities(page, search)}
      />
      <ConfirmDialog
        open={confirmStatus !== null}
        onOpenChange={(open) => { if (!open) setConfirmStatus(null) }}
        title="Change Opportunity Status"
        description="Are you sure you want to change this opportunity's status?"
        confirmLabel="Change Status"
        variant="default"
        onConfirm={handleConfirmStatus}
      />
      <ConfirmDialog
        open={confirmRating !== null}
        onOpenChange={(open) => { if (!open) setConfirmRating(null) }}
        title="Change Opportunity Rating"
        description={`Mark this opportunity as ${confirmRating?.rating ?? ''}?`}
        confirmLabel="Change Rating"
        variant="default"
        onConfirm={handleConfirmRating}
      />
    </div>
  )
}
