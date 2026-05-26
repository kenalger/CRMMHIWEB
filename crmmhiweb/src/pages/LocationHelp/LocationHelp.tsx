import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { LocationHelpSteps } from '@/components/shared/LocationHelp'
import { ROUTES } from '@/router/routes'

export function LocationHelp() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <PageHeader
        title="Location Help"
        description="We couldn't access your location. Follow the steps below to enable it."
      />

      <Card className="border-border/60 shadow-sm overflow-hidden p-0">
        <LocationHelpSteps onLocationGranted={() => navigate(ROUTES.DASHBOARD)} />
      </Card>
    </div>
  )
}
