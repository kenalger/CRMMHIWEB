import { useEffect, useCallback, useState } from 'react'
import { Plus, Users, User, UserX } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { usePeopleStore } from '@/store/usePeopleStore'
import { useAuthStore } from '@/store/useAuthStore'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { getContactColumns } from './components/ContactColumns'
import { NewContactModal } from './components/NewContactModal'
import { EditContactModal } from './components/EditContactModal'
import { ContactDetailModal } from './components/ContactDetailModal'
import { ReassignContactModal } from './components/ReassignContactModal'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import type { PersonResponse } from '@/types/person.types'

type ViewMode = 'all' | 'mine' | 'unowned'

export function Contacts() {
  const { people, total, page, pageSize, totalPages, isLoading, fetchPeople, fetchMyContacts, reassign } = usePeopleStore()
  const currentUserId = useAuthStore((s) => s.user?.id ?? null)
  const [viewMode, setViewMode] = useState<ViewMode>('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [reassignTarget, setReassignTarget] = useState<PersonResponse | null>(null)
  const [confirmStatus, setConfirmStatus] = useState<{ id: string; status: string } | null>(null)

  // The Unowned tab is the All-contacts query restricted to OwnerUserId IS NULL.
  // The My-contacts query already includes unowned rows so claimable contacts
  // surface naturally for regular sellers.
  const fetchCurrent = useCallback(
    (p?: number, s?: string, size?: number) => {
      if (viewMode === 'mine') return fetchMyContacts(p, s, undefined, undefined, size, false)
      if (viewMode === 'unowned') return fetchPeople(p, s, undefined, undefined, size, true)
      return fetchPeople(p, s, undefined, undefined, size, false)
    },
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

  const handlePageSizeChange = (newSize: number) => {
    void fetchCurrent(1, search, newSize)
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

  const handleClaim = async (person: PersonResponse) => {
    if (currentUserId == null) {
      toast.error('You need to be signed in to claim contacts.')
      return
    }
    try {
      await reassign(person.id, currentUserId)
      toast.success('Contact claimed')
      void fetchCurrent(page, search)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const columns = getContactColumns({
    onChangeStatus: handleChangeStatus,
    onEdit: (id) => setEditId(id),
    onView: (id) => setViewId(id),
    onReassign: (person) => setReassignTarget(person),
    onClaim: handleClaim,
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
        <div className="inline-flex rounded-lg border border-border p-1 bg-muted">
          <button
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'all'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Users className="h-4 w-4" />
            All Contacts
          </button>
          <button
            onClick={() => setViewMode('mine')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'mine'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="h-4 w-4" />
            My Contacts
          </button>
          <button
            onClick={() => setViewMode('unowned')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              viewMode === 'unowned'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserX className="h-4 w-4" />
            Unowned
          </button>
        </div>
      </div>
      <SearchBar placeholder="Search by name, company, email, or phone..." onSearch={handleSearch} />
      <DataTable
        columns={columns}
        data={people}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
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
      <ReassignContactModal
        open={reassignTarget !== null}
        onOpenChange={(open) => { if (!open) setReassignTarget(null) }}
        contactId={reassignTarget?.id ?? ''}
        contactName={
          reassignTarget
            ? `${reassignTarget.firstName} ${reassignTarget.lastName}`.trim()
            : ''
        }
        currentOwnerUserId={reassignTarget?.ownerUserId ?? null}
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
