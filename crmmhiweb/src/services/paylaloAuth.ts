import { createClient } from '@supabase/supabase-js'

// Paylalo is a Supabase Auth project we use purely as an identity provider.
// We sign users in here, get a JWT, then send that JWT to MobileCRM's .NET API
// which validates it against Paylalo's JWKS and looks up the local CRM user
// row by email / AuthSub. The CRM Users / Organizations tables live in a
// DIFFERENT Supabase project — we do not read CRM data via this client.
//
// supabase-js handles:
//  - Email/password sign-in against Paylalo
//  - Persisting the session in localStorage under the storageKey below
//  - Auto-refreshing the access token before expiry (default ~1h)
const PAYLALO_URL = import.meta.env.VITE_PAYLALO_URL as string
const PAYLALO_ANON_KEY = import.meta.env.VITE_PAYLALO_ANON_KEY as string

if (!PAYLALO_URL || !PAYLALO_ANON_KEY) {
  throw new Error(
    'Missing VITE_PAYLALO_URL or VITE_PAYLALO_ANON_KEY in .env — Paylalo auth cannot initialize.',
  )
}

export const paylaloAuth = createClient(PAYLALO_URL, PAYLALO_ANON_KEY, {
  auth: {
    storageKey: 'paylalo-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})

// Cached so request interceptors can read it synchronously. Updated by the
// onAuthStateChange subscriber below (covers sign-in, sign-out, and the
// auto-refresh-token event). The initial restore from localStorage happens
// after page load; ensurePaylaloSessionLoaded() awaits it from app bootstrap.
let cachedAccessToken: string | null = null

paylaloAuth.auth.onAuthStateChange((_event, session) => {
  cachedAccessToken = session?.access_token ?? null
})

export function getPaylaloAccessToken(): string | null {
  return cachedAccessToken
}

// Awaits the persisted session restore. Call once during app bootstrap before
// the first authenticated request fires — otherwise the request goes out
// without an Authorization header and the API returns 401.
export async function ensurePaylaloSessionLoaded(): Promise<void> {
  const { data } = await paylaloAuth.auth.getSession()
  cachedAccessToken = data.session?.access_token ?? null
}
