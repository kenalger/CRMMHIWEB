import { Dialog, DialogContent } from '@/components/ui/dialog'
import { LocationHelpSteps } from './LocationHelpSteps'

interface LocationHelpModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLocationGranted?: () => void
}

export function LocationHelpModal({ open, onOpenChange, onLocationGranted }: LocationHelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        <LocationHelpSteps
          onComplete={() => onOpenChange(false)}
          onLocationGranted={onLocationGranted}
        />
      </DialogContent>
    </Dialog>
  )
}
