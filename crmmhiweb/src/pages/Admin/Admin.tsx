import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Plus, ArrowRightLeft, History } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminStore } from '@/store/useAdminStore'
import { ROUTES } from '@/router/routes'
import { ReassignProspectModal } from './components/ReassignProspectModal'
import { ReassignmentHistoryModal } from './components/ReassignmentHistoryModal'
import { AdminCreateTaskModal } from './components/AdminCreateTaskModal'

export function Admin() {
  const { contacts, prospects, tasks, isLoading, fetchContacts, fetchProspects, fetchTasks } = useAdminStore()
  const [reassignTarget, setReassignTarget] = useState<{ id: string; name: string } | null>(null)
  const [historyTarget, setHistoryTarget] = useState<{ id: string; name: string } | null>(null)
  const [createTaskOpen, setCreateTaskOpen] = useState(false)

  useEffect(() => {
    void fetchContacts()
    void fetchProspects()
    void fetchTasks()
  }, [fetchContacts, fetchProspects, fetchTasks])

  return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader title="Admin Panel" description="View all team data across the organization" />
      <Tabs defaultValue="contacts">
        <TabsList>
          <TabsTrigger value="contacts">Contacts ({contacts.length})</TabsTrigger>
          <TabsTrigger value="prospects">Deals ({prospects.length})</TabsTrigger>
          {/* Tasks tab temporarily hidden — restore by un-commenting this trigger and the matching TabsContent below. */}
          {/* <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger> */}
        </TabsList>

        <TabsContent value="contacts" className="mt-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : contacts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link to={ROUTES.CONTACT_DETAIL(c.id)} className="font-medium hover:underline">
                        {c.firstName} {c.lastName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{c.email ?? '—'}</TableCell>
                    <TableCell className="text-sm">{c.companyName ?? '—'}</TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(c.createdAtUtc), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="prospects" className="mt-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : prospects.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link to={ROUTES.OPPORTUNITY_DETAIL(p.id)} className="font-medium hover:underline">
                        {p.name}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                      {p.amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="text-sm">{p.salesStageName ?? '—'}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell>{p.rating ? <Badge variant="outline">{p.rating}</Badge> : '—'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setReassignTarget({ id: p.id, name: p.name })}
                        >
                          <ArrowRightLeft className="h-4 w-4 mr-1" />
                          Reassign
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setHistoryTarget({ id: p.id, name: p.name })}
                        >
                          <History className="h-4 w-4 mr-1" />
                          History
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="mt-4">
          <div className="flex justify-end mb-3">
            <Button size="sm" onClick={() => setCreateTaskOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> Create Task
            </Button>
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : tasks.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="max-w-xs">
                      <Link to={ROUTES.TASK_DETAIL(t.id)} className="font-medium hover:underline line-clamp-1">
                        {t.description}
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant="outline">{t.priority}</Badge></TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                    <TableCell className="text-sm">{t.ownerUserName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(t.completeAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {reassignTarget && (
        <ReassignProspectModal
          open
          onOpenChange={(open) => { if (!open) setReassignTarget(null) }}
          prospectId={reassignTarget.id}
          prospectName={reassignTarget.name}
          onSuccess={() => void fetchProspects()}
        />
      )}
      {historyTarget && (
        <ReassignmentHistoryModal
          open
          onOpenChange={(open) => { if (!open) setHistoryTarget(null) }}
          prospectId={historyTarget.id}
          prospectName={historyTarget.name}
        />
      )}
      <AdminCreateTaskModal
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
        onSuccess={() => void fetchTasks()}
      />
    </div>
  )
}
