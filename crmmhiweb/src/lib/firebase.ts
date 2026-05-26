import { initializeApp } from 'firebase/app'
import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string,
}

let messaging: Messaging | null = null

function isFirebaseConfigured(): boolean {
  return !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('YOUR_')
}

export function getFirebaseMessaging(): Messaging | null {
  if (!isFirebaseConfigured()) return null
  if (messaging) return messaging

  try {
    const app = initializeApp(firebaseConfig)
    messaging = getMessaging(app)
    return messaging
  } catch {
    return null
  }
}

export async function requestNotificationPermission(): Promise<string | null> {
  const m = getFirebaseMessaging()
  if (!m) return null

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return null

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY as string
  if (!vapidKey || vapidKey.startsWith('YOUR_')) return null

  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')

    // Send Firebase config to the service worker so it can handle background messages
    const sw = registration.active ?? registration.installing ?? registration.waiting
    sw?.postMessage({ type: 'FIREBASE_CONFIG', config: firebaseConfig })

    const token = await getToken(m, {
      vapidKey,
      serviceWorkerRegistration: registration,
    })
    return token
  } catch {
    return null
  }
}

export function onForegroundMessage(callback: (payload: { title: string; body: string; data?: Record<string, string> }) => void) {
  const m = getFirebaseMessaging()
  if (!m) return () => {}

  return onMessage(m, (payload) => {
    callback({
      title: payload.notification?.title ?? 'Notification',
      body: payload.notification?.body ?? '',
      data: payload.data as Record<string, string> | undefined,
    })
  })
}
