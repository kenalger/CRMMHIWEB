import { useEffect, useState } from 'react'
import { Users, Share2, Copy, Mail, X } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { MembersModal } from './MembersModal'

export function OrgBanner() {
  const { organization, fetchCurrent } = useOrganizationStore()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [membersOpen, setMembersOpen] = useState(false)

  useEffect(() => {
    void fetchCurrent()
  }, [fetchCurrent])

  if (!organization) return null

  const handleCopy = () => {
    void navigator.clipboard.writeText(organization.inviteCode)
    toast.success('Invite code copied to clipboard')
  }

  const handleEmail = () => {
    const subject = encodeURIComponent(`Join ${organization.name}`)
    const body = encodeURIComponent(
      `Join ${organization.name} using this invite code: ${organization.inviteCode}`,
    )
    window.open(`mailto:?subject=${subject}&body=${body}`)
    setInviteOpen(false)
  }

  return (
    <>
      <Card className="border-emerald-200 bg-emerald-50/50 overflow-hidden relative">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-emerald-900">{organization.name}</h3>
              <p className="text-xs text-emerald-700 mt-0.5">
                {organization.memberCount} {organization.memberCount === 1 ? 'member' : 'members'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                onClick={() => setMembersOpen(true)}
              >
                <Users className="h-4 w-4 mr-1" />
                Members
              </Button>
              <Button
                size="sm"
                className="bg-emerald-700 hover:bg-emerald-800 text-white"
                onClick={() => setInviteOpen(true)}
              >
                <Share2 className="h-4 w-4 mr-1" />
                Invite
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <MembersModal open={membersOpen} onOpenChange={setMembersOpen} />

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Share Invite Code</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg border-2 border-dashed border-emerald-300 bg-emerald-50 p-6 text-center">
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 mb-2">
                Your unique code
              </p>
              <p className="text-2xl font-bold tracking-widest text-emerald-900">
                {organization.inviteCode}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Button onClick={handleCopy} className="w-full">
                <Copy className="h-4 w-4 mr-2" />
                Copy Code
              </Button>
              <Button variant="outline" onClick={handleEmail} className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                Share via Email
              </Button>
              <Button variant="ghost" onClick={() => setInviteOpen(false)} className="w-full">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
