import { useEffect, useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { SearchBar } from '@/components/shared/SearchBar'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useTasksStore } from '@/store/useTasksStore'
import { getTaskColumns } from './components/TaskColumns'
import { NewTaskModal } from './components/NewTaskModal'
import { TaskDetailModal } from './components/TaskDetailModal'
import { EditTaskModal } from './components/EditTaskModal'

export function Tasks() {
  const { tasks, total, page, totalPages, isLoading, fetchTasks, changeStatus, deleteTask } = useTasksStore()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [newTaskOpen, setNewTaskOpen] = useState(false)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [editId, setEditId] = useState<number | null>(null)

  useEffect(() => { void fetchTasks(1, search) }, [fetchTasks, search])

  const handleSearch = useCallback((value: string) => setSearch(value), [])
  const handlePageChange = (newPage: number) => { void fetchTasks(newPage, search) }

  const handleChangeStatus = async (id: number, status: string) => {
    try {
      await changeStatus(id, status)
      toast.success('Task updated')
    } catch {
      toast.error('Failed to update task')
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteTask(deleteId)
      toast.success('Task deleted')
    } catch {
      toast.error('Failed to delete task')
    } finally {
      setDeleteId(null)
    }
  }

  const columns = getTaskColumns({
    onView: (id) => setDetailId(id),
    onEdit: (id) => setEditId(id),
    onChangeStatus: handleChangeStatus,
    onDelete: (id) => setDeleteId(id),
  })

  const refresh = () => void fetchTasks(page, search)

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader
        title="Tasks"
        description="Manage your to-do items"
        action={
          <Button onClick={() => setNewTaskOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Task
          </Button>
        }
      />
      <SearchBar placeholder="Search tasks..." onSearch={handleSearch} />
      <DataTable
        columns={columns} data={tasks} isLoading={isLoading}
        page={page} totalPages={totalPages} total={total} onPageChange={handlePageChange}
      />
      <NewTaskModal
        open={newTaskOpen}
        onOpenChange={setNewTaskOpen}
        onSuccess={() => void fetchTasks(1, search)}
      />
      <TaskDetailModal
        open={detailId !== null}
        onOpenChange={(open) => { if (!open) setDetailId(null) }}
        taskId={detailId ?? 0}
        onSuccess={refresh}
      />
      <EditTaskModal
        open={editId !== null}
        onOpenChange={(open) => { if (!open) setEditId(null) }}
        taskId={editId ?? 0}
        onSuccess={refresh}
      />
      <ConfirmDialog
        open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null) }}
        title="Delete Task" description="Are you sure you want to delete this task? This cannot be undone."
        confirmLabel="Delete" onConfirm={handleDelete}
      />
    </div>
  )
}
