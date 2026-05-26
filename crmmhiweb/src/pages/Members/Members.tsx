import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { useAuthStore } from '@/store/useAuthStore'
import type { MemberResponse } from '@/types/organization.types'

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function Members() {
  const { members, isLoading, fetchMembers, removeMember, updateMemberRole } = useOrganizationStore()
  const currentUser = useAuthStore((s) => s.user)
  const [removeTarget, setRemoveTarget] = useState<MemberResponse | null>(null)

  useEffect(() => { void fetchMembers() }, [fetchMembers])

  const handleRoleChange = async (member: MemberResponse, role: 'CoAdmin' | 'Member' | 'Supervisor') => {
    try {
      await updateMemberRole(member.id, role)
      toast.success('Role updated')
    } catch {
      toast.error('Failed to update role')
    }
  }

  const handleRemove = async () => {
    if (!removeTarget) return
    try {
      await removeMember(removeTarget.id)
      toast.success('Member removed')
    } catch {
      toast.error('Failed to remove member')
    } finally {
      setRemoveTarget(null)
    }
  }

  const isAdmin = currentUser?.role === 'Admin'

  return (
    <div className="space-y-4 max-w-3xl">
      <PageHeader title="Team Members" description="Manage your organization members" />
      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-4 p-4">
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarFallback className="text-sm">
                      {getInitials(member.firstName, member.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {format(new Date(member.joinedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {isAdmin && member.role !== 'Admin' ? (
                    <Select
                      value={member.role}
                      onValueChange={(role) => handleRoleChange(member, role as 'CoAdmin' | 'Member' | 'Supervisor')}
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CoAdmin">CoAdmin</SelectItem>
                        <SelectItem value="Supervisor">Supervisor</SelectItem>
                        <SelectItem value="Member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="outline" className="text-xs">{member.role}</Badge>
                  )}
                  {isAdmin && member.role !== 'Admin' && (
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setRemoveTarget(member)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <ConfirmDialog
        open={removeTarget !== null}
        onOpenChange={(open) => { if (!open) setRemoveTarget(null) }}
        title="Remove Member"
        description={`Remove ${removeTarget?.firstName} ${removeTarget?.lastName} from the organization?`}
        confirmLabel="Remove"
        onConfirm={handleRemove}
      />
    </div>
  )
}
