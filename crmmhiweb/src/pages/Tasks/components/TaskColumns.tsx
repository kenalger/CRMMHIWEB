import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import type { TaskResponse } from '@/types/task.types'

interface TaskColumnsOptions {
  onView: (id: number) => void
  onEdit: (id: number) => void
  onChangeStatus: (id: number, status: string) => void
  onDelete: (id: number) => void
}

export function getTaskColumns({ onView, onEdit, onChangeStatus, onDelete }: TaskColumnsOptions): ColumnDef<TaskResponse>[] {
  return [
    {
      accessorKey: 'description',
      header: 'Task',
      cell: ({ row }) => (
        <button
          className="font-medium hover:underline line-clamp-2 text-left"
          onClick={() => onView(row.original.id)}
        >
          {row.original.description}
        </button>
      ),
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: ({ row }) => <Badge variant="outline">{row.original.priority}</Badge>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'completeAt',
      header: 'Due',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(row.original.completeAt), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      accessorKey: 'ownerUserName',
      header: 'Assigned To',
      cell: ({ row }) => <span className="text-sm">{row.original.ownerUserName}</span>,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const task = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(task.id)}>View</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(task.id)}>Edit</DropdownMenuItem>
              {task.status !== 'Completed' && (
                <DropdownMenuItem onClick={() => onChangeStatus(task.id, 'Completed')}>
                  Mark Complete
                </DropdownMenuItem>
              )}
              <DropdownMenuItem className="text-destructive" onClick={() => onDelete(task.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
