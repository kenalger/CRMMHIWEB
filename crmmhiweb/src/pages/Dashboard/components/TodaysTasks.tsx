import { useEffect, useState } from 'react'
import { format, isToday } from 'date-fns'
import { CheckCircle2, Circle, ClipboardList } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { tasksService } from '@/services/tasksService'
import { TaskDetailModal } from '@/pages/Tasks/components/TaskDetailModal'
import type { TaskResponse } from '@/types/task.types'

const priorityClass: Record<string, string> = {
  High: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/30',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30',
  Low: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-400/30',
}

export function TodaysTasks() {
  const [tasks, setTasks] = useState<TaskResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [completing, setCompleting] = useState<Set<number>>(new Set())
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    void load()
  }, [])

  async function load() {
    setIsLoading(true)
    try {
      const res = await tasksService.getAll(1, 100)
      const todayTasks = res.data.items.filter((t) => isToday(new Date(t.completeAt)))
      setTasks(todayTasks)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleComplete(id: number) {
    setCompleting((prev) => new Set(prev).add(id))
    try {
      await tasksService.changeStatus(id, 'Completed')
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: 'Completed' } : t))
      )
    } finally {
      setCompleting((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  const pending = tasks.filter((t) => t.status !== 'Completed')
  const completed = tasks.filter((t) => t.status === 'Completed')

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
            Tasks for Today
            <span className="text-xs font-normal text-muted-foreground">
              {format(new Date(), 'MMMM d, yyyy')}
            </span>
          </CardTitle>
          {!isLoading && (
            <span className="text-xs text-muted-foreground">
              {completed.length}/{tasks.length} done
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No tasks due today.
          </p>
        ) : (
          <ul className="space-y-2">
            {[...pending, ...completed].map((task) => {
              const isDone = task.status === 'Completed'
              const isCompleting = completing.has(task.id)
              return (
                <li
                  key={task.id}
                  onClick={() => { setSelectedTaskId(task.id); setDetailOpen(true) }}
                  className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors cursor-pointer hover:bg-muted/30 ${
                    isDone ? 'bg-muted/40 border-border/40' : 'bg-background border-border/60'
                  }`}
                >
                  <button
                    disabled={isDone || isCompleting}
                    onClick={(e) => { e.stopPropagation(); void handleComplete(task.id) }}
                    className="mt-0.5 shrink-0 text-muted-foreground hover:text-emerald-600 disabled:cursor-default disabled:opacity-60 transition-colors"
                    title={isDone ? 'Completed' : 'Mark as complete'}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${
                        isDone ? 'line-through text-muted-foreground' : 'text-foreground'
                      }`}
                    >
                      {task.description}
                    </p>
                    {task.ownerUserName && (
                      <p className="text-xs text-muted-foreground mt-0.5">{task.ownerUserName}</p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={`shrink-0 text-xs ${priorityClass[task.priority] ?? ''}`}
                  >
                    {task.priority}
                  </Badge>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>

      {selectedTaskId && (
        <TaskDetailModal
          open={detailOpen}
          onOpenChange={setDetailOpen}
          taskId={selectedTaskId}
          onSuccess={() => void load()}
        />
      )}
    </Card>
  )
}
