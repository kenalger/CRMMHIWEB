import type { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import type { OpportunityResponse } from '@/types/opportunity.types'
import type { SalesStageResponse } from '@/types/salesStage.types'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })
}

interface OpportunityColumnsOptions {
  onChangeStatus: (id: string, status: string) => void
  onChangeRating: (id: string, rating: string) => void
  onChangeStage: (id: string, salesStageId: number | null, stageName: string) => void
  onEdit: (id: string) => void
  onView: (id: string) => void
  onClaim: (id: string) => void
  onRelease: (id: string) => void
  stages: SalesStageResponse[]
}

export function getOpportunityColumns({ onChangeStatus, onChangeRating, onChangeStage, onEdit, onView, onClaim, onRelease, stages }: OpportunityColumnsOptions): ColumnDef<OpportunityResponse>[] {
  const activeStages = stages.filter((s) => s.isActive)
  return [
    {
      accessorKey: 'personName',
      header: 'Contact Name',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.personName ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'personCompanyName',
      header: 'Company',
      cell: ({ row }) => (
        <span className="text-sm">{row.original.personCompanyName ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Product Name',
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
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <StatusBadge status={row.original.status} />
          {row.original.isReleased && (
            <Badge variant="outline" className="border-amber-300 bg-amber-50 text-[10px] text-amber-900 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
              Released
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'rating',
      header: 'Rating',
      cell: ({ row }) => (
        row.original.rating ? <Badge variant="outline">{row.original.rating}</Badge> : <span className="text-muted-foreground text-sm">—</span>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const opp = row.original
        const isClosed = opp.status === 'Won' || opp.status === 'Lost'
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(opp.id)}>View</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(opp.id)} disabled={isClosed}>Edit</DropdownMenuItem>
              {opp.isReleased ? (
                <DropdownMenuItem onClick={() => onClaim(opp.id)}>Claim deal</DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onRelease(opp.id)} disabled={isClosed}>
                  Release to org
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger disabled={isClosed}>Change Stage</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => onChangeStage(opp.id, null, 'None')}>
                    None
                  </DropdownMenuItem>
                  {activeStages.map((s) => (
                    <DropdownMenuItem
                      key={s.id}
                      onClick={() => onChangeStage(opp.id, s.id, s.name)}
                      disabled={opp.salesStageId === s.id}
                    >
                      {s.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem onClick={() => onChangeStatus(opp.id, 'Won')} disabled={isClosed}>
                Mark Won
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeStatus(opp.id, 'Lost')} disabled={isClosed}>
                Mark Lost
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeRating(opp.id, 'Cold')} disabled={isClosed}>
                Mark Cold
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onChangeRating(opp.id, 'Hot')} disabled={isClosed}>
                Mark Hot
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
