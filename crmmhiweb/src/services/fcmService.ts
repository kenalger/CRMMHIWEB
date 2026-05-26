import { api } from './api'

export const fcmService = {
  subscribe: (token: string) =>
    api.post('/api/fcm/subscribe', { token }),

  unsubscribe: (token: string) =>
    api.post('/api/fcm/unsubscribe', { token }),
}
