import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Activity } from 'lucide-react'
import type { ActivityItem } from '@/types/activity.types'

interface ActivityFeedProps {
  activities: ActivityItem[]
  isLoading: boolean
}

export function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-80 pr-3">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
                <Activity className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No activity yet</p>
              <p className="text-xs text-muted-foreground mt-1">Activity will appear here as your team works</p>
            </div>
          ) : (
            <div className="space-y-1">
              {activities.map((item, index) => (
                <div key={item.id} className="flex gap-3 py-3 relative">
                  {index < activities.length - 1 && (
                    <div className="absolute left-4 top-11 bottom-0 w-px bg-border/60" />
                  )}
                  <Avatar className="h-8 w-8 flex-shrink-0 ring-2 ring-background">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                      {item.actorInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug text-foreground">{item.title}</p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      <span className="font-medium text-foreground/70">{item.actorName}</span>
                      {' · '}
                      {format(new Date(item.createdAtUtc), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
