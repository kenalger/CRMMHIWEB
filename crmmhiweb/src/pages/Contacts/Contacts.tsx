import { useEffect, useCallback, useState } from 'react'
import { Plus, Users, User } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { usePeopleStore } from '@/store/usePeopleStore'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { getContactColumns } from './components/ContactColumns'
import { NewContactModal } from './components/NewContactModal'
import { EditContactModal } from './components/EditContactModal'
import { ContactDetailModal } from './components/ContactDetailModal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

type ViewMode = 'all' | 'mine'

export function Contacts() {
  const { people, total, page, totalPages, isLoading, fetchPeople, fetchMyContacts } = usePeopleStore()
  const [viewMode, setViewMode] = useState<ViewMode>('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [confirmStatus, setConfirmStatus] = useState<{ id: string; status: string } | null>(null)

  const fetchCurrent = useCallback(
    (p?: number, s?: string) =>
      viewMode === 'mine' ? fetchMyContacts(p, s) : fetchPeople(p, s),
    [viewMode, fetchPeople, fetchMyContacts],
  )

  useEffect(() => {
    void fetchCurrent(1, search)
  }, [fetchCurrent, search])

  const handleSearch = useCallback((value: string) => {
    setSearch(value)
  }, [])

  const handlePageChange = (newPage: number) => {
    void fetchCurrent(newPage, search)
  }

  const handleChangeStatus = (id: string, status: string) => {
    setConfirmStatus({ id, status })
  }

  const handleConfirmStatus = async () => {
    if (!confirmStatus) return
    try {
      await peopleService.changeStatus(confirmStatus.id, confirmStatus.status)
      toast.success('Status updated')
      void fetchCurrent(page, search)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmStatus(null)
    }
  }

  const columns = getContactColumns({
    onChangeStatus: handleChangeStatus,
    onEdit: (id) => setEditId(id),
    onView: (id) => setViewId(id),
  })

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader
        title="Contacts"
        description="Manage your customer contacts"
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Contact
          </Button>
        }
      />
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg border border-gray-200 p-1 bg-gray-50">
          <button
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'all'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Users className="h-4 w-4" />
            All Contacts
          </button>
          <button
            onClick={() => setViewMode('mine')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'mine'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <User className="h-4 w-4" />
            My Contacts
          </button>
        </div>
      </div>
      <SearchBar placeholder="Search contacts..." onSearch={handleSearch} />
      <DataTable
        columns={columns}
        data={people}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={handlePageChange}
      />
      <NewContactModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => void fetchCurrent(1, search)}
      />
      <EditContactModal
        open={!!editId}
        onOpenChange={(open) => { if (!open) setEditId(null) }}
        contactId={editId ?? ''}
        onSuccess={() => void fetchCurrent(page, search)}
      />
      <ContactDetailModal
        open={!!viewId}
        onOpenChange={(open) => { if (!open) setViewId(null) }}
        contactId={viewId ?? ''}
        onSuccess={() => void fetchCurrent(page, search)}
      />
      <ConfirmDialog
        open={confirmStatus !== null}
        onOpenChange={(open) => { if (!open) setConfirmStatus(null) }}
        title="Change Contact Status"
        description="Are you sure you want to change this contact's status?"
        confirmLabel="Change Status"
        variant="default"
        onConfirm={handleConfirmStatus}
      />
    </div>
  )
}
