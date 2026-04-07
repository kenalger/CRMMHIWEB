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
import { Badge } from '@/components/ui/badge'
import type { OpportunityResponse } from '@/types/opportunity.types'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

interface OpportunityColumnsOptions {
  onChangeStatus: (id: string, status: string) => void
  onChangeRating: (id: string, rating: string) => void
  onEdit: (id: string) => void
  onView: (id: string) => void
}

export function getOpportunityColumns({ onChangeStatus, onChangeRating, onEdit, onView }: OpportunityColumnsOptions): ColumnDef<OpportunityResponse>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <button
          onClick={() => onView(row.original.id)}
          className="font-medium hover:underline text-left"
        >
          {row.original.name}
        </button>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-medium">{formatCurrency(row.original.amount)}</span>
      ),
    },
    {
      accessorKey: 'salesStageName',
      header: 'Stage',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.salesStageName ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'rating',
      header: 'Rating',
      cell: ({ row }) => (
        row.original.rating ? <Badge variant="outline">{row.original.rating}</Badge> : <span className="text-muted-foreground text-sm">—</span>
      ),
    },
    {
      accessorKey: 'expectedCloseDateUtc',
      header: 'Close Date',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.expectedCloseDateUtc
            ? format(new Date(row.original.expectedCloseDateUtc), 'MMM d, yyyy')
            : '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const opp = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(opp.id)}>View</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(opp.id)}>Edit</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeStatus(opp.id, 'Won')}>
                Mark Won
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeStatus(opp.id, 'Lost')}>
                Mark Lost
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeRating(opp.id, 'Cold')}>
                Mark Cold
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeRating(opp.id, 'Hot')}>
                Mark Hot
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
