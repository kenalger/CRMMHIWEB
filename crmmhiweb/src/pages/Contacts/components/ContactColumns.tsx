import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { PersonResponse } from '@/types/person.types'

interface ContactColumnsOptions {
  onChangeStatus: (id: string, status: string) => void
  onEdit: (id: string) => void
  onView: (id: string) => void
  onReassign: (person: PersonResponse) => void
  onClaim: (person: PersonResponse) => void
}

export function getContactColumns({ onChangeStatus, onEdit, onView, onReassign, onClaim }: ContactColumnsOptions): ColumnDef<PersonResponse>[] {
  return [
    {
      accessorKey: 'firstName',
      header: 'Name',
      cell: ({ row }) => (
        <button
          onClick={() => onView(row.original.id)}
          className="font-medium hover:underline text-left"
        >
          {row.original.firstName} {row.original.lastName}
        </button>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.email ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.phone ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'companyName',
      header: 'Company',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.companyName ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: 'owner',
      header: 'Owner',
      cell: ({ row }) =>
        row.original.ownerUserId == null ? (
          <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            Unowned
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">Assigned</span>
        ),
    },
    {
      accessorKey: 'createdAtUtc',
      header: 'Created',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(row.original.createdAtUtc), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const person = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(person.id)}>View</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(person.id)}>Edit</DropdownMenuItem>
              {person.ownerUserId == null ? (
                <DropdownMenuItem onClick={() => onClaim(person)}>Claim contact</DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onReassign(person)}>Reassign…</DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() =>
                  onChangeStatus(person.id, person.status === 'Active' ? 'Inactive' : 'Active')
                }
              >
                {person.status === 'Active' ? 'Deactivate' : 'Activate'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
