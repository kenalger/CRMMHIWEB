import { useState } from 'react'
import {
  MapPin,
  Globe,
  Laptop,
  Smartphone,
  Lock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Compass,
  Apple,
  AppWindow,
  RotateCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface InstructionItem {
  text: string
  hint?: string
}

const browserSteps: Record<string, { label: string; icon: typeof Globe; steps: InstructionItem[] }> = {
  chrome: {
    label: 'Chrome',
    icon: Globe,
    steps: [
      { text: 'Click the lock icon next to the website address.' },
      { text: 'Find "Location" in the dropdown.' },
      { text: 'Switch it to Allow.', hint: 'Then refresh the page.' },
    ],
  },
  edge: {
    label: 'Edge',
    icon: AppWindow,
    steps: [
      { text: 'Click the lock icon to the left of the URL.' },
      { text: 'Tap "Permissions for this site".' },
      { text: 'Set Location to Allow.', hint: 'Reload the page after.' },
    ],
  },
  safari: {
    label: 'Safari',
    icon: Compass,
    steps: [
      { text: 'Open Safari → Settings → Websites.' },
      { text: 'Pick "Location" from the left menu.' },
      { text: 'Set this site to Allow.' },
    ],
  },
}

const laptopSteps: Record<string, { label: string; icon: typeof AppWindow; steps: InstructionItem[] }> = {
  windows: {
    label: 'Windows',
    icon: AppWindow,
    steps: [
      { text: 'Open Settings → Privacy & security → Location.' },
      { text: 'Turn on "Location services".' },
      { text: 'Make sure your browser is allowed below.' },
    ],
  },
  mac: {
    label: 'Mac',
    icon: Apple,
    steps: [
      { text: 'Open System Settings → Privacy & Security.' },
      { text: 'Click "Location Services" and turn it on.' },
      { text: 'Check the box next to your browser.' },
    ],
  },
}

const phoneSteps: Record<string, { label: string; icon: typeof Smartphone; steps: InstructionItem[] }> = {
  android: {
    label: 'Android',
    icon: Smartphone,
    steps: [
      { text: 'Open Settings → Location.' },
      { text: 'Toggle "Use location" on.' },
      { text: 'In your browser, allow location for this site.' },
    ],
  },
  iphone: {
    label: 'iPhone',
    icon: Apple,
    steps: [
      { text: 'Open Settings → Privacy & Security → Location Services.' },
      { text: 'Turn Location Services on.' },
      { text: 'Scroll down, find your browser, set it to "While Using".' },
    ],
  },
}

interface PlatformStepProps {
  data: Record<string, { label: string; icon: typeof Globe; steps: InstructionItem[] }>
  defaultTab: string
  accent: string
}

function PlatformStep({ data, defaultTab, accent }: PlatformStepProps) {
  const keys = Object.keys(data)
  return (
    <Tabs defaultValue={defaultTab} className="w-full">
      <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${keys.length}, minmax(0, 1fr))` }}>
        {keys.map((key) => {
          const Icon = data[key].icon
          return (
            <TabsTrigger key={key} value={key} className="gap-1.5">
              <Icon className="h-3.5 w-3.5" />
              {data[key].label}
            </TabsTrigger>
          )
        })}
      </TabsList>
      {keys.map((key) => (
        <TabsContent key={key} value={key} className="mt-4">
          <ol className="space-y-3">
            {data[key].steps.map((step, idx) => (
              <li key={idx} className="flex gap-3 items-start">
                <div
                  className={`flex-shrink-0 h-7 w-7 rounded-full ${accent} text-white text-xs font-bold flex items-center justify-center mt-0.5`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-sm leading-relaxed">{step.text}</p>
                  {step.hint && (
                    <p className="text-xs text-muted-foreground mt-1">{step.hint}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </TabsContent>
      ))}
    </Tabs>
  )
}

export interface LocationHelpStepsProps {
  onComplete?: () => void
  onLocationGranted?: () => void
}

export function LocationHelpSteps({ onComplete, onLocationGranted }: LocationHelpStepsProps) {
  const [step, setStep] = useState(0)
  const totalSteps = 5

  const next = () => setStep((s) => Math.min(s + 1, totalSteps - 1))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const handleRetry = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          onLocationGranted?.()
          onComplete?.()
        },
        () => setStep(1),
      )
    }
  }

  const progress = ((step + 1) / totalSteps) * 100

  return (
    <div className="flex flex-col">
      {/* Header with progress */}
      <div className="px-6 pt-6 pb-4 border-b bg-muted/30">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Step {step + 1} of {totalSteps}
          </span>
          <span className="text-xs text-muted-foreground">
            {Math.round(progress)}%
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Step content */}
      <div className="px-6 py-6 min-h-[340px]">
        {step === 0 && (
          <div className="text-center space-y-4 py-4">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <MapPin className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Location not detected</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                We need your location to work properly. Let&apos;s walk through how to turn it on — only takes a minute.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs bg-muted px-2.5 py-1 rounded-full">
                <Globe className="h-3 w-3" /> Browser
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-muted px-2.5 py-1 rounded-full">
                <Laptop className="h-3 w-3" /> Laptop
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-muted px-2.5 py-1 rounded-full">
                <Smartphone className="h-3 w-3" /> Phone
              </span>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Globe className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h2 className="text-base font-bold">Allow in your browser</h2>
                <p className="text-xs text-muted-foreground">Pick the one you use</p>
              </div>
            </div>
            <PlatformStep data={browserSteps} defaultTab="chrome" accent="bg-blue-500" />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Laptop className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-base font-bold">Turn on your laptop</h2>
                <p className="text-xs text-muted-foreground">System-level location</p>
              </div>
            </div>
            <PlatformStep data={laptopSteps} defaultTab="windows" accent="bg-emerald-500" />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Smartphone className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <h2 className="text-base font-bold">On your phone</h2>
                <p className="text-xs text-muted-foreground">If you&apos;re using mobile</p>
              </div>
            </div>
            <PlatformStep data={phoneSteps} defaultTab="android" accent="bg-purple-500" />
          </div>
        )}

        {step === 4 && (
          <div className="text-center space-y-4 py-6">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold">All set!</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                Tap below to test it. If your browser asks, choose <span className="font-medium text-foreground">Allow</span>.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground inline-flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              Your location is only used while the app is open.
            </div>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 px-6 py-4 border-t bg-muted/30">
        <Button
          variant="ghost"
          size="sm"
          onClick={back}
          disabled={step === 0}
          className="gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>

        {step < totalSteps - 1 ? (
          <Button size="sm" onClick={next} className="gap-1">
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button size="sm" onClick={handleRetry} className="gap-1.5">
            <RotateCw className="h-3.5 w-3.5" />
            Try now
          </Button>
        )}
      </div>
    </div>
  )
}
