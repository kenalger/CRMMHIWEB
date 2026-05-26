import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { requestNotificationPermission, onForegroundMessage } from '@/lib/firebase'
import { fcmService } from '@/services/fcmService'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * Hook that initializes FCM:
 * 1. Requests notification permission
 * 2. Gets the FCM token
 * 3. Subscribes the token on the backend (topic-based)
 * 4. Listens for foreground messages and shows toast notifications
 *
 * Place this once in a layout component that wraps all authenticated pages.
 */
export function useFcmNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const navigate = useNavigate()
  const registeredRef = useRef(false)

  useEffect(() => {
    if (!isAuthenticated || registeredRef.current) return

    let unsubscribeForeground: (() => void) | undefined

    const init = async () => {
      const token = await requestNotificationPermission()
      if (!token) return

      // Subscribe on backend (adds to org topic)
      try {
        await fcmService.subscribe(token)
        registeredRef.current = true
      } catch {
        // Non-critical — backend may not be reachable
      }

      // Listen for foreground messages
      unsubscribeForeground = onForegroundMessage(({ title, body, data }) => {
        toast(title, {
          description: body,
          action: data?.url
            ? { label: 'View', onClick: () => navigate(data.url) }
            : undefined,
          duration: 8000,
        })
      })
    }

    void init()

    return () => {
      unsubscribeForeground?.()
    }
  }, [isAuthenticated, navigate])
}
