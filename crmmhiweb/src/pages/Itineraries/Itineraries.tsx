import { useEffect, useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useItinerariesStore } from '@/store/useItinerariesStore'
import { getItineraryColumns } from './components/ItineraryColumns'
import { NewItineraryModal } from './components/NewItineraryModal'
import { ItineraryDetailModal } from './components/ItineraryDetailModal'

export function Itineraries() {
  const { itineraries, total, page, totalPages, isLoading, fetchItineraries, deleteItinerary } = useItinerariesStore()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [newModalOpen, setNewModalOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)

  useEffect(() => { void fetchItineraries(1, search) }, [fetchItineraries, search])

  const handleSearch = useCallback((value: string) => setSearch(value), [])
  const handlePageChange = (newPage: number) => { void fetchItineraries(newPage, search) }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteItinerary(deleteId)
      toast.success('Itinerary deleted')
    } catch {
      toast.error('Failed to delete itinerary')
    } finally {
      setDeleteId(null)
    }
  }

  const columns = getItineraryColumns({ onView: (id) => setDetailId(id), onDelete: (id) => setDeleteId(id) })

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader
        title="Itineraries"
        description="Manage your travel and event plans"
        action={
          <Button onClick={() => setNewModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Itinerary
          </Button>
        }
      />
      <SearchBar placeholder="Search itineraries..." onSearch={handleSearch} />
      <DataTable
        columns={columns} data={itineraries} isLoading={isLoading}
        page={page} totalPages={totalPages} total={total} onPageChange={handlePageChange}
      />
      <NewItineraryModal
        open={newModalOpen}
        onOpenChange={setNewModalOpen}
        onSuccess={() => void fetchItineraries(1, search)}
      />
      {detailId && (
        <ItineraryDetailModal
          open={detailId !== null}
          onOpenChange={(open) => { if (!open) setDetailId(null) }}
          itineraryId={detailId}
        />
      )}
      <ConfirmDialog
        open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Delete Itinerary" description="Are you sure you want to delete this itinerary?"
        confirmLabel="Delete" onConfirm={handleDelete}
      />
    </div>
  )
}
