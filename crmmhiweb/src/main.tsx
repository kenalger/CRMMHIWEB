import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ensurePaylaloSessionLoaded } from '@/services/paylaloAuth'

// Hydrate the Paylalo session from localStorage BEFORE the first render so
// the axios interceptor has a token available on the first authenticated
// request. Failing here is fatal — without auth there's nothing to render.
ensurePaylaloSessionLoaded().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
