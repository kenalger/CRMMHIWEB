import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Mail, Lock, Eye, EyeOff, ArrowRight, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
})

type FormValues = z.infer<typeof schema>

// Same shape as the main form — used inside the Paylalo modal. Kept separate
// so the two forms don't share state (typing in one shouldn't populate the
// other).
const paylaloSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type PaylaloFormValues = z.infer<typeof paylaloSchema>

export function Login() {
  const navigate = useNavigate()
  const { login, loginWithPaylalo, isLoading } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [paylaloOpen, setPaylaloOpen] = useState(false)
  const [showPaylaloPassword, setShowPaylaloPassword] = useState(false)
  const [paylaloError, setPaylaloError] = useState<string | null>(null)
  const [paylaloLoading, setPaylaloLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
  })

  const paylaloForm = useForm<PaylaloFormValues>({
    resolver: zodResolver(paylaloSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      toast.error('Login failed. Check your credentials.')
    }
  }

  // "Continue with Paylalo" — authenticates against Paylalo's Supabase Auth
  // instead of the legacy /api/auth/login. The .NET API accepts both token
  // issuers, so the user lands in the same dashboard either way.
  const onPaylaloSubmit = async (values: PaylaloFormValues) => {
    setPaylaloError(null)
    setPaylaloLoading(true)
    try {
      await loginWithPaylalo(values.email, values.password)
      setPaylaloOpen(false)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (err) {
      setPaylaloError(err instanceof Error ? err.message : 'Sign-in failed.')
    } finally {
      setPaylaloLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Sign In</h1>
        <p className="text-sm text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel className="text-sm font-medium text-foreground">Email Address</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                      aria-hidden="true"
                    />
                    <Input
                      type="email"
                      placeholder="name@company.com"
                      autoComplete="email"
                      className="pl-9 h-11 bg-muted/40 border-border/60 focus-visible:bg-background"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <FormLabel className="text-sm font-medium text-foreground">Password</FormLabel>
                  <Link
                    to={ROUTES.FORGOT_PASSWORD}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                      aria-hidden="true"
                    />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="pl-9 pr-10 h-11 bg-muted/40 border-border/60 focus-visible:bg-background"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="remember"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    id="remember"
                  />
                </FormControl>
                <FormLabel
                  htmlFor="remember"
                  className="text-sm font-normal text-muted-foreground cursor-pointer"
                >
                  Stay signed in for 30 days
                </FormLabel>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading}
            className={cn(
              'w-full h-11 gap-2 palette-hover-glow',
            )}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
            {!isLoading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </Button>
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            Or
          </span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setPaylaloError(null)
          paylaloForm.reset()
          setPaylaloOpen(true)
        }}
        className="w-full h-11 gap-2 font-medium"
      >
        Continue with <span className="italic">Paylalo</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="font-medium text-primary hover:underline"
        >
          Register
        </Link>
      </p>

      <Dialog
        open={paylaloOpen}
        onOpenChange={(open) => {
          if (paylaloLoading) return
          setPaylaloOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Continue with <span className="italic font-semibold">Paylalo</span>
              <ExternalLink className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </DialogTitle>
            <DialogDescription>
              Already have a Paylalo account? Sign in with those credentials — your CRM
              profile is linked by email.
            </DialogDescription>
          </DialogHeader>

          <Form {...paylaloForm}>
            <form
              onSubmit={paylaloForm.handleSubmit(onPaylaloSubmit)}
              className="space-y-4"
            >
              <FormField
                control={paylaloForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-medium text-foreground">
                      Paylalo email
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                          aria-hidden="true"
                        />
                        <Input
                          type="email"
                          placeholder="you@paylalo.com"
                          autoComplete="email"
                          autoFocus
                          className="pl-9 h-11"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={paylaloForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-medium text-foreground">
                      Paylalo password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                          aria-hidden="true"
                        />
                        <Input
                          type={showPaylaloPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          autoComplete="current-password"
                          className="pl-9 pr-10 h-11"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPaylaloPassword((v) => !v)}
                          aria-label={showPaylaloPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {showPaylaloPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {paylaloError && (
                <p className="text-sm text-destructive" role="alert">
                  {paylaloError}
                </p>
              )}

              <Button
                type="submit"
                disabled={paylaloLoading}
                className="w-full h-11 gap-2"
              >
                {paylaloLoading ? 'Signing in with Paylalo…' : 'Sign in with Paylalo'}
                {!paylaloLoading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
