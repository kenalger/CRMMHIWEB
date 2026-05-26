import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { CheckCircle2, Edit, RotateCcw, UserRoundCog, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import { useAuthStore } from '@/store/useAuthStore'
import { EditTaskModal } from './EditTaskModal'
import { ReassignTaskModal } from './ReassignTaskModal'
import type { TaskResponse } from '@/types/task.types'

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
  const [reassignOpen, setReassignOpen] = useState(false)
  const [isChangingStatus, setIsChangingStatus] = useState(false)
  const user = useAuthStore((s) => s.user)
  const canReassign = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="flex flex-row items-center justify-between pr-8">
            <DialogTitle>Task Details</DialogTitle>
            {task && (
              <div className="flex gap-2">
                {canReassign && (
                  <Button variant="outline" size="sm" onClick={() => setReassignOpen(true)}>
                    <UserRoundCog className="h-4 w-4 mr-1" /> Reassign
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                  <Edit className="h-4 w-4 mr-1" /> Edit
                </Button>
              </div>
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
                    onClick={() => setConfirmAction({ title: 'Task is Completed', message: 'Mark this task as completed?', newStatus: 'Completed' })}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    Task is Completed
                  </Button>
                  <Button
                    variant="destructive"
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
        <>
          <EditTaskModal
            open={editOpen}
            onOpenChange={setEditOpen}
            taskId={task.id}
            onSuccess={(updated) => {
              setTask(updated)
              onSuccess?.()
            }}
          />
          {canReassign && (
            <ReassignTaskModal
              open={reassignOpen}
              onOpenChange={setReassignOpen}
              task={task}
              onSuccess={(updated) => {
                setTask(updated)
                onSuccess?.()
              }}
            />
          )}
        </>
      )}

      <Dialog open={confirmAction !== null} onOpenChange={(open) => { if (!open) setConfirmAction(null) }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{confirmAction?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirmAction?.message}</p>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setConfirmAction(null)} disabled={isChangingStatus}>
              Cancel
            </Button>
            <LoadingButton
              onClick={() => confirmAction && void handleChangeStatus(confirmAction.newStatus)}
              loading={isChangingStatus}
              loadingText="Saving..."
            >
              Confirm
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
