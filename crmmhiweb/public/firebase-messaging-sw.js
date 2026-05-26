/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.7.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/11.7.1/firebase-messaging-compat.js')

// Firebase config is injected by the main app via the service worker message channel.
// We also accept a static fallback for cases where the SW starts before the page.
let firebaseInitialized = false

self.addEventListener('message', (event) => {
  if (event.data?.type === 'FIREBASE_CONFIG' && !firebaseInitialized) {
    firebase.initializeApp(event.data.config)
    firebaseInitialized = true
    setupMessaging()
  }
})

function setupMessaging() {
  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || 'MobileCRM'
    const options = {
      body: payload.notification?.body || '',
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      data: payload.data,
    }
    self.registration.showNotification(title, options)
  })
}

// Handle notification click — navigate to the URL in the data payload
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/weekly-reports'
  event.waitUntil(clients.openWindow(url))
})
