import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Edit, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import type { TaskResponse } from '@/types/task.types'

export function TaskDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [task, setTask] = useState<TaskResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    tasksService.getById(Number(id))
      .then((res) => setTask(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return <PageLoader />
  if (!task) return <p className="text-muted-foreground">Task not found.</p>

  return (
    <div className="space-y-4 max-w-2xl">
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TASKS)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Tasks
      </Button>
      <PageHeader
        title="Task Details"
        action={
          <Button variant="outline" size="sm" asChild>
            <Link to={ROUTES.TASK_EDIT(task.id)}><Edit className="h-4 w-4 mr-1" /> Edit</Link>
          </Button>
        }
      />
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
    </div>
  )
}
