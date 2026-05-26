import { useOrganizationStore } from './useOrganizationStore'
import { usePeopleStore } from './usePeopleStore'
import { useOpportunitiesStore } from './useOpportunitiesStore'
import { useTasksStore } from './useTasksStore'
import { useItinerariesStore } from './useItinerariesStore'
import { useDashboardStore } from './useDashboardStore'
import { useAdminStore } from './useAdminStore'
import { useSalesStageStore } from './useSalesStageStore'
import { useSourceStore } from './useSourceStore'
import { useActivityTypeStore } from './useActivityTypeStore'
import { useClaudeInsightsStore } from './useClaudeInsightsStore'

/**
 * Clears cached data from all organization-scoped stores so that
 * switching organizations doesn't show stale data from the previous org.
 */
export function resetOrgStores() {
  useOrganizationStore.getState().reset()
  usePeopleStore.getState().reset()
  useOpportunitiesStore.getState().reset()
  useTasksStore.getState().reset()
  useItinerariesStore.getState().reset()
  useDashboardStore.getState().reset()
  useAdminStore.getState().reset()
  useSalesStageStore.getState().reset()
  useSourceStore.getState().reset()
  useActivityTypeStore.getState().reset()
  useClaudeInsightsStore.getState().reset()
}
