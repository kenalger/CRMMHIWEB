import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { usePeopleStore } from '@/store/usePeopleStore'
import { getErrorMessage } from '@/services/api'

const RELEASE = '__release__'

interface ReassignContactModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contactId: string
  contactName: string
  /** Current owner — used to default the dropdown and to disable the same-as-current option. */
  currentOwnerUserId: number | null
  onSuccess?: () => void
}

export function ReassignContactModal({
  open,
  onOpenChange,
  contactId,
  contactName,
  currentOwnerUserId,
  onSuccess,
}: ReassignContactModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [selected, setSelected] = useState<string>('')
  const { members, fetchMembers } = useOrganizationStore()
  const { reassign } = usePeopleStore()

  useEffect(() => {
    if (open) {
      void fetchMembers()
      setSelected('')
    }
  }, [open, fetchMembers])

  const handleSubmit = async () => {
    if (!selected) {
      toast.error('Choose a team member or "Release contact".')
      return
    }
    setIsLoading(true)
    try {
      const newOwnerUserId = selected === RELEASE ? null : Number(selected)
      await reassign(contactId, newOwnerUserId)
      toast.success(newOwnerUserId == null ? 'Contact released' : 'Contact reassigned')
      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reassign Contact</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Reassign <span className="font-medium">{contactName}</span> to another team member,
          or release it so anyone in the organization can claim it.
        </p>
        <div className="space-y-2">
          <Label>Assign To</Label>
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger>
              <SelectValue placeholder="Select member or release..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={RELEASE}>Release contact (no owner)</SelectItem>
              {members
                .filter((m) => m.userId !== currentOwnerUserId)
                .map((m) => (
                  <SelectItem key={m.userId} value={String(m.userId)}>
                    {m.firstName} {m.lastName}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <LoadingButton type="button" onClick={handleSubmit} loading={isLoading} loadingText="Saving...">
            Reassign
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
