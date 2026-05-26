import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { PlusCircle, X, Search, Briefcase, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { tasksService } from '@/services/tasksService'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import type { OpportunityResponse } from '@/types/opportunity.types'

const schema = z.object({
  description: z.string().min(1, 'Description is required'),
  priority: z.string().min(1, 'Priority is required'),
  completeAt: z.string().min(1, 'Due date is required'),
})

type FormValues = z.infer<typeof schema>

interface NewTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function NewTaskModal({ open, onOpenChange, onSuccess }: NewTaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const user = useAuthStore((s) => s.user)
  const { members, fetchMembers } = useOrganizationStore()
  const canAssign = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'

  // Member picker
  const [assignToUserId, setAssignToUserId] = useState<number | null>(null)
  const [assignToName, setAssignToName] = useState('')
  const [showMemberPicker, setShowMemberPicker] = useState(false)
  const [memberSearch, setMemberSearch] = useState('')

  useEffect(() => {
    if (open && canAssign) void fetchMembers()
  }, [open, canAssign, fetchMembers])

  const filteredMembers = members.filter((m) => m.role !== 'Admin' && m.role !== 'Supervisor').filter((m) => {
    if (!memberSearch) return true
    const name = `${m.firstName} ${m.lastName}`.toLowerCase()
    return name.includes(memberSearch.toLowerCase()) || m.email.toLowerCase().includes(memberSearch.toLowerCase())
  })

  // Prospect picker
  const [opportunityId, setOpportunityId] = useState<string | null>(null)
  const [opportunityName, setOpportunityName] = useState('')
  const [showOpportunityPicker, setShowOpportunityPicker] = useState(false)
  const [opportunitySearch, setOpportunitySearch] = useState('')
  const [opportunityResults, setOpportunityResults] = useState<OpportunityResponse[]>([])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', priority: 'Medium', completeAt: '' },
  })

  const handleOpportunitySearch = async (text: string) => {
    setOpportunitySearch(text)
    try {
      const res = await opportunitiesService.getByOrganizationAndUser(1, 20, { search: text || undefined })
      setOpportunityResults(res.data.items)
    } catch {
      // ignore
    }
  }

  const openOpportunityPicker = () => {
    void opportunitiesService.getByOrganizationAndUser(1, 20).then((res) => setOpportunityResults(res.data.items)).catch(() => {})
    setShowOpportunityPicker(true)
  }

  const resetPickers = () => {
    setAssignToUserId(null)
    setAssignToName('')
    setShowMemberPicker(false)
    setMemberSearch('')
    setOpportunityId(null)
    setOpportunityName('')
    setShowOpportunityPicker(false)
    setOpportunitySearch('')
    setOpportunityResults([])
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset()
      resetPickers()
    }
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      if (assignToUserId) {
        await tasksService.adminCreate({
          assignToUserId,
          description: values.description,
          opportunityId: opportunityId,
          priority: values.priority,
          completeAt: new Date(values.completeAt).toISOString(),
        })
        toast.success('Task created and assigned')
      } else {
        await tasksService.create({
          description: values.description,
          opportunityId: opportunityId,
          priority: values.priority,
          completeAt: new Date(values.completeAt).toISOString(),
        })
        toast.success('Task created')
      }
      onOpenChange(false)
      form.reset()
      resetPickers()
      onSuccess?.()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Task</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description *</FormLabel>
                <FormControl><Textarea rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="completeAt" render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date *</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* ── Assign To (optional, Admin/CoAdmin only) ── */}
            {canAssign && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Assign To (optional)</label>

                {assignToUserId && assignToName ? (
                  <div className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-2 rounded-md border px-3 py-2 text-sm">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {assignToName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="flex-1 truncate font-medium">{assignToName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setAssignToUserId(null); setAssignToName('') }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : !showMemberPicker ? (
                  <button
                    type="button"
                    onClick={() => setShowMemberPicker(true)}
                    className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold text-primary hover:bg-accent"
                  >
                    <UserPlus className="h-4 w-4" />
                    Select a team member
                  </button>
                ) : (
                  <div className="rounded-md border">
                    <div className="flex items-center gap-2 border-b px-3 py-2">
                      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <input
                        autoFocus
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                        placeholder="Search members…"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => { setShowMemberPicker(false); setMemberSearch('') }}
                      >
                        <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                    <div className="max-h-36 overflow-y-auto">
                      <button
                        type="button"
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                        onClick={() => { setAssignToUserId(null); setAssignToName(''); setShowMemberPicker(false); setMemberSearch('') }}
                      >
                        <X className="h-3.5 w-3.5" /> None (assign to myself)
                      </button>
                      {filteredMembers.map((m) => (
                        <button
                          key={m.userId}
                          type="button"
                          className="flex w-full items-center gap-2 border-t px-3 py-2 text-left text-sm hover:bg-accent"
                          onClick={() => {
                            setAssignToUserId(m.userId)
                            setAssignToName(`${m.firstName} ${m.lastName}`)
                            setShowMemberPicker(false)
                            setMemberSearch('')
                          }}
                        >
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {m.firstName[0]}{m.lastName[0]}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="truncate font-medium">{m.firstName} {m.lastName}</div>
                            <div className="truncate text-xs text-muted-foreground">{m.email}</div>
                          </div>
                        </button>
                      ))}
                      {filteredMembers.length === 0 && (
                        <div className="px-3 py-4 text-center text-xs text-muted-foreground">No members found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Prospect (optional) ── */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Deal (optional)</label>

              {opportunityId && opportunityName ? (
                /* Selected state */
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <Briefcase className="h-4 w-4 shrink-0 text-primary" />
                    <span className="flex-1 truncate font-medium">{opportunityName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setOpportunityId(null); setOpportunityName('') }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : !showOpportunityPicker ? (
                /* Closed state — select button */
                <button
                  type="button"
                  onClick={openOpportunityPicker}
                  className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold text-primary hover:bg-accent"
                >
                  <PlusCircle className="h-4 w-4" />
                  Select a deal
                </button>
              ) : (
                /* Open state — inline search + list */
                <div className="rounded-md border">
                  <div className="flex items-center gap-2 border-b px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      autoFocus
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="Search deals…"
                      value={opportunitySearch}
                      onChange={(e) => void handleOpportunitySearch(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => { setShowOpportunityPicker(false); setOpportunitySearch('') }}
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                  <div className="max-h-36 overflow-y-auto">
                    {/* None option */}
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                      onClick={() => { setOpportunityId(null); setOpportunityName(''); setShowOpportunityPicker(false); setOpportunitySearch('') }}
                    >
                      <X className="h-3.5 w-3.5" /> None
                    </button>
                    {opportunityResults.map((opp) => (
                      <button
                        key={opp.id}
                        type="button"
                        className="flex w-full items-center gap-2 border-t px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={() => {
                          setOpportunityId(opp.id)
                          setOpportunityName(opp.name)
                          setShowOpportunityPicker(false)
                          setOpportunitySearch('')
                        }}
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <Briefcase className="h-3 w-3 text-primary" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="truncate font-medium">{opp.name}</div>
                          {opp.description && <div className="truncate text-xs text-muted-foreground">{opp.description}</div>}
                        </div>
                      </button>
                    ))}
                    {opportunityResults.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-muted-foreground">No deals found</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                Create Task
              </LoadingButton>
            </div>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
