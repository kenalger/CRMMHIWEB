import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminStore } from '@/store/useAdminStore'
import { getErrorMessage } from '@/services/api'
import type { ReassignmentHistoryResponse } from '@/types/opportunity.types'

interface ReassignmentHistoryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prospectId: string
  prospectName: string
}

export function ReassignmentHistoryModal({ open, onOpenChange, prospectId, prospectName }: ReassignmentHistoryModalProps) {
  const [history, setHistory] = useState<ReassignmentHistoryResponse[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { getReassignmentHistory } = useAdminStore()

  useEffect(() => {
    if (!open || !prospectId) return
    setIsLoading(true)
    getReassignmentHistory(prospectId)
      .then(setHistory)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [open, prospectId, getReassignmentHistory])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Reassignment History &mdash; {prospectName}</DialogTitle>
        </DialogHeader>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>By</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : history.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                    No reassignment history
                  </TableCell>
                </TableRow>
              ) : (
                history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell className="text-sm">{h.fromUserName}</TableCell>
                    <TableCell className="text-sm">{h.toUserName}</TableCell>
                    <TableCell className="text-sm">{h.reassignedByUserName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{h.reason ?? '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(h.reassignedAtUtc), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  )
}
