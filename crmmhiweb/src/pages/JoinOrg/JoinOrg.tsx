import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'
import { organizationService } from '@/services/organizationService'
import { getErrorMessage } from '@/services/api'

const schema = z.object({
  inviteCode: z.string().min(1, 'Invite code is required'),
})

type FormValues = z.infer<typeof schema>

export function JoinOrg() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { inviteCode: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      // Strip spaces, dashes, and normalize to uppercase before sending
      const cleanCode = values.inviteCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
      const res = await organizationService.join({ inviteCode: cleanCode })
      // Backend returns a fresh JWT with the real OrganizationId — update auth and refresh orgs
      const { replaceToken } = useAuthStore.getState()
      replaceToken(res.data.token, res.data.user)
      useAuthStore.setState({ isAuthenticated: true })
      toast.success('Joined organization!')
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Join Organization</CardTitle>
        <CardDescription>Enter your invite code to join a team</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="inviteCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invite Code</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your invite code" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Joining...' : 'Join Organization'}
            </Button>
          </form>
        </Form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Want to create a new org?{' '}
          <Link to={ROUTES.CREATE_ORG} className="underline underline-offset-4 hover:text-primary">
            Create organization
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
