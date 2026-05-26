import { useEffect, useState } from 'react'
import { TrendingUp, Tag, ListChecks } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { useSalesStageStore } from '@/store/useSalesStageStore'
import { useSourceStore } from '@/store/useSourceStore'
import { useActivityTypeStore } from '@/store/useActivityTypeStore'
import { SalesStagesPanel } from './components/SalesStagesPanel'
import { SourcesPanel } from './components/SourcesPanel'
import { ActivityTypesPanel } from './components/ActivityTypesPanel'

type SectionKey = 'stages' | 'sources' | 'activity-types'

const SECTIONS: {
  key: SectionKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { key: 'stages',         label: 'Sales Stages',   icon: TrendingUp },
  { key: 'sources',        label: 'Sources',        icon: Tag },
  { key: 'activity-types', label: 'Activity Types', icon: ListChecks },
]

export function Maintenance() {
  const [active, setActive] = useState<SectionKey>('stages')

  const stageCount = useSalesStageStore((s) => s.stages.length)
  const sourceCount = useSourceStore((s) => s.sources.length)
  const activityCount = useActivityTypeStore((s) => s.activityTypes.length)

  // Eager prefetch so the sidebar counts are accurate before the user clicks a section.
  useEffect(() => {
    void useSalesStageStore.getState().fetchStages()
    void useSourceStore.getState().fetchSources()
    void useActivityTypeStore.getState().fetch()
  }, [])

  const counts: Record<SectionKey, number> = {
    stages: stageCount,
    sources: sourceCount,
    'activity-types': activityCount,
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance"
        description="Configure the catalogs that power your pipeline, contacts, and activity logging."
      />

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Sidebar */}
        <nav className="lg:sticky lg:top-4 lg:self-start">
          <ul className="space-y-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              const isActive = active === s.key
              return (
                <li key={s.key}>
                  <button
                    onClick={() => setActive(s.key)}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold border-l-2 border-primary'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="flex-1 truncate">{s.label}</span>
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 h-5 min-w-[1.25rem] justify-center font-mono"
                    >
                      {counts[s.key]}
                    </Badge>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Panel pane */}
        <div className="max-w-3xl">
          {active === 'stages' && <SalesStagesPanel />}
          {active === 'sources' && <SourcesPanel />}
          {active === 'activity-types' && <ActivityTypesPanel />}
        </div>
      </div>
    </div>
  )
}
