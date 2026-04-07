import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, TrendingUp, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/router/routes'
import type { MyDataResponse } from '@/types/dashboard.types'

interface MyDataSectionProps {
  myData: MyDataResponse | null
  isLoading: boolean
}

export function MyDataSection({ myData, isLoading }: MyDataSectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="border-border/60 shadow-sm flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-500" />
            My Contacts
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pt-0">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
            </div>
          ) : (myData?.people ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No contacts assigned yet</p>
          ) : (
            <div className="space-y-1">
              {(myData?.people ?? []).slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  to={ROUTES.CONTACT_DETAIL(p.id)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-600 flex-shrink-0">
                      {p.firstName.charAt(0)}{p.lastName.charAt(0)}
                    </div>
                    <span className="text-sm font-medium group-hover:text-primary transition-colors">
                      {p.firstName} {p.lastName}
                    </span>
                  </div>
                  <Badge variant="outline" className="text-xs font-normal">{p.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-2 border-t border-border/50">
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground" asChild>
            <Link to={ROUTES.CONTACTS}>
              View all contacts <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardFooter>
      </Card>

      <Card className="border-border/60 shadow-sm flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-500" />
            My Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pt-0">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
            </div>
          ) : (myData?.opportunities ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No opportunities assigned yet</p>
          ) : (
            <div className="space-y-1">
              {(myData?.opportunities ?? []).slice(0, 5).map((o) => (
                <Link
                  key={o.id}
                  to={ROUTES.OPPORTUNITY_DETAIL(o.id)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
                >
                  <span className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                    {o.name}
                  </span>
                  <Badge variant="outline" className="text-xs font-normal flex-shrink-0 ml-2">{o.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-2 border-t border-border/50">
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground" asChild>
            <Link to={ROUTES.OPPORTUNITIES}>
              View all opportunities <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
