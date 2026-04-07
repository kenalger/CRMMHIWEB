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
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
})

type FormValues = z.infer<typeof schema>

export function CreateOrg() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      const res = await organizationService.create({ name: values.name })
      // Backend returns a fresh JWT with the real OrganizationId — save both token and user
      useAuthStore.setState({
        token: res.data.token,
        user: res.data.user,
        isAuthenticated: true,
      })
      toast.success('Organization created!')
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
        <CardTitle>Create Organization</CardTitle>
        <CardDescription>Set up your team&apos;s workspace</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Acme Corp" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Organization'}
            </Button>
          </form>
        </Form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Have an invite code?{' '}
          <Link to={ROUTES.JOIN_ORG} className="underline underline-offset-4 hover:text-primary">
            Join existing org
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
