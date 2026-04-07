import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { CheckCircle2, Edit, RotateCcw, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import { EditTaskModal } from './EditTaskModal'
import type { TaskResponse } from '@/types/task.types'

const modalStyle = {
  ['--background' as string]: '0 0% 100%',
  ['--foreground' as string]: '142 50% 8%',
  ['--card' as string]: '0 0% 100%',
  ['--card-foreground' as string]: '142 50% 8%',
  ['--popover' as string]: '0 0% 100%',
  ['--popover-foreground' as string]: '142 50% 8%',
  ['--muted-foreground' as string]: '142 20% 40%',
  ['--muted' as string]: '142 20% 95%',
  ['--accent' as string]: '142 30% 92%',
  ['--accent-foreground' as string]: '142 50% 15%',
  ['--border' as string]: '142 71% 38%',
  ['--input' as string]: '142 71% 38%',
  ['--ring' as string]: '142 71% 38%',
  backgroundColor: 'hsl(0 0% 100%)',
  color: 'hsl(142 50% 8%)',
}

interface TaskDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  taskId: number
  onSuccess?: () => void
}

export function TaskDetailModal({ open, onOpenChange, taskId, onSuccess }: TaskDetailModalProps) {
  const [task, setTask] = useState<TaskResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [isChangingStatus, setIsChangingStatus] = useState(false)
  const [confirmAction, setConfirmAction] = useState<{
    title: string; message: string; newStatus: string
  } | null>(null)

  useEffect(() => {
    if (!open || !taskId) return
    setIsLoading(true)
    tasksService.getById(taskId)
      .then((res) => setTask(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [open, taskId])

  async function handleChangeStatus(newStatus: string) {
    if (!task) return
    setIsChangingStatus(true)
    try {
      await tasksService.changeStatus(task.id, newStatus)
      setTask((prev) => prev ? { ...prev, status: newStatus } : prev)
      setConfirmAction(null)
      onSuccess?.()
      toast.success(`Task marked as ${newStatus}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsChangingStatus(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg" style={modalStyle}>
          <DialogHeader className="flex flex-row items-center justify-between pr-8">
            <DialogTitle>Task Details</DialogTitle>
            {task && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4 mr-1" /> Edit
              </Button>
            )}
          </DialogHeader>

          {isLoading ? (
            <PageLoader />
          ) : task ? (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base">Details</CardTitle>
                  <div className="flex gap-2">
                    <StatusBadge status={task.status} />
                    <Badge variant="outline">{task.priority}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{task.description}</p>
                  <dl className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Due Date</dt>
                      <dd className="mt-0.5 text-sm">{format(new Date(task.completeAt), 'PPP')}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Assigned To</dt>
                      <dd className="mt-0.5 text-sm">{task.ownerUserName}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              {/* Status action buttons */}
              {task.status === 'Pending' ? (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => setConfirmAction({ title: 'Task is Completed', message: 'Mark this task as completed?', newStatus: 'Completed' })}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    Task is Completed
                  </Button>
                  <Button
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => setConfirmAction({ title: 'Unable to Complete', message: 'Mark this task as unable to complete?', newStatus: 'Unable to Complete' })}
                  >
                    <XCircle className="h-4 w-4 mr-1.5" />
                    Unable to Complete
                  </Button>
                </div>
              ) : (
                <div className="mt-2">
                  <Button
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={() => setConfirmAction({ title: 'Reopen Task', message: 'Move this task back to Pending?', newStatus: 'Pending' })}
                  >
                    <RotateCcw className="h-4 w-4 mr-1.5" />
                    Reopen Task
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {task && (
        <EditTaskModal
          open={editOpen}
          onOpenChange={setEditOpen}
          taskId={task.id}
          onSuccess={(updated) => {
            setTask(updated)
            onSuccess?.()
          }}
        />
      )}

      <Dialog open={confirmAction !== null} onOpenChange={(open) => { if (!open) setConfirmAction(null) }}>
        <DialogContent className="sm:max-w-sm" style={modalStyle}>
          <DialogHeader>
            <DialogTitle>{confirmAction?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirmAction?.message}</p>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setConfirmAction(null)} disabled={isChangingStatus}>
              Cancel
            </Button>
            <Button
              onClick={() => confirmAction && void handleChangeStatus(confirmAction.newStatus)}
              disabled={isChangingStatus}
            >
              {isChangingStatus ? 'Saving...' : 'Confirm'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
