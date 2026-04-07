import { useNavigate } from 'react-router-dom'
import { UserPlus, TrendingUp, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/router/routes'

export function QuickActions() {
  const navigate = useNavigate()

  const actions = [
    { label: 'Add Contact', icon: UserPlus, route: ROUTES.CONTACTS },
    { label: 'Create Prospect', icon: TrendingUp, route: ROUTES.OPPORTUNITIES },
    { label: 'Add Task', icon: CheckSquare, route: ROUTES.TASK_NEW },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {actions.map(({ label, icon: Icon, route }) => (
        <Button key={label} variant="outline" onClick={() => navigate(route)}>
          <Icon className="h-4 w-4 mr-2" />
          {label}
        </Button>
      ))}
    </div>
  )
}
