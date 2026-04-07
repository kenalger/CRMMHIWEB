import { Outlet } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'

export function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[420px] xl:w-[480px] flex-shrink-0 flex-col items-center justify-center p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, hsl(142 71% 25%) 0%, hsl(152 60% 38%) 50%, hsl(162 50% 45%) 100%)' }}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, hsl(142 71% 55%), transparent 70%)', transform: 'translate(-30%, -30%)' }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full"
            style={{ background: 'radial-gradient(circle, hsl(142 71% 55%), transparent 70%)', transform: 'translate(30%, 30%)' }} />
        </div>
        <div className="relative z-10 max-w-sm w-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl"
              style={{ background: 'hsl(142 71% 38%)' }}>
              M
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">MHI CRM</h1>
              <p className="text-sm" style={{ color: 'hsl(142 30% 75%)' }}>Myvan Holdings Inc.</p>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
            Your complete<br />CRM platform
          </h2>
          <p className="leading-relaxed" style={{ color: 'hsl(142 30% 80%)' }}>
            Manage contacts, track opportunities, and grow your pipeline — all in one place.
          </p>
          <div className="mt-10 space-y-3">
            {['Manage contacts & leads', 'Track your sales pipeline', 'Collaborate with your team'].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'hsl(142 71% 38%)' }}>
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-sm" style={{ color: 'hsl(142 30% 85%)' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8 lg:hidden">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 bg-primary">
              M
            </div>
            <h1 className="text-2xl font-bold tracking-tight">MHI CRM</h1>
            <p className="text-sm text-muted-foreground mt-1">Myvan Holdings Inc.</p>
          </div>
          <Outlet />
        </div>
      </div>
      <Toaster richColors closeButton position="bottom-right" />
    </div>
  )
}
