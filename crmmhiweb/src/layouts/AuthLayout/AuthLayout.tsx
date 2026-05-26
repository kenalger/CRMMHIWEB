import { Outlet } from 'react-router-dom'
import { Users, GitBranch, Share2, HelpCircle } from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import appIcon from '@/assets/app-icon.png'

const features = [
  { icon: Users, label: 'Manage contacts & leads' },
  { icon: GitBranch, label: 'Track your sales pipeline' },
  { icon: Share2, label: 'Collaborate with your team' },
] as const

export function AuthLayout() {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Left branding panel — teal brand, decorative concentric rings */}
      <aside
        className="hidden lg:flex lg:w-[44%] xl:w-[48%] flex-shrink-0 flex-col justify-between p-12 xl:p-16 relative overflow-hidden text-white"
        style={{ background: 'hsl(195 69% 39%)' }}
      >
        {/* Decorative concentric ring backdrop (palette-only on default theme) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -top-40 -left-40 w-[700px] h-[700px] rounded-full border border-white/40" />
          <div className="absolute -top-20 -left-20 w-[560px] h-[560px] rounded-full border border-white/30" />
          <div className="absolute top-20 left-20 w-[420px] h-[420px] rounded-full border border-white/20" />
          <div className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full border border-white/25" />
        </div>

        {/* Soft palette glows (default-theme-only) */}
        <span aria-hidden="true" className="palette-blob palette-blob-yellow -top-24 right-10 h-72 w-72" />
        <span aria-hidden="true" className="palette-blob palette-blob-orange bottom-20 -left-10 h-64 w-64" />

        {/* Top: logo + headline + description */}
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-12">
            <img
              src={appIcon}
              alt="Vant"
              className="w-12 h-12 object-contain"
            />
            <div className="leading-tight">
              <div className="font-quicksand text-2xl font-bold tracking-tight text-white">
                Vant
              </div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/70 mt-0.5">
                Visionary Analytics &amp; Network Tracker
              </div>
            </div>
          </div>

          <h2 className="text-3xl xl:text-4xl font-semibold leading-tight mb-4">
            Your complete customer management suite
          </h2>
          <p className="text-sm xl:text-base leading-relaxed text-white/75 max-w-md">
            Empower your sales team with enterprise-grade tools designed for modern
            connectivity and rapid growth.
          </p>

          <ul className="mt-12 space-y-5">
            {features.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4">
                <span className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm ring-1 ring-white/20 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-white" aria-hidden="true" />
                </span>
                <span className="text-sm xl:text-[15px] font-medium text-white/90">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs text-white/60">
          © {new Date().getFullYear()} Vant. Enterprise Connectivity for the Modern World.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex-1 flex flex-col bg-background relative">
        {/* Top-right Support link */}
        <div className="absolute top-6 right-6 lg:top-8 lg:right-10">
          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            Support
          </a>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-16">
          <div className="w-full max-w-md">
            {/* Mobile-only logo (left panel hidden) */}
            <div className="flex lg:hidden items-center gap-3 justify-center mb-10">
              <img
                src={appIcon}
                alt="Vant"
                className="w-11 h-11 object-contain"
              />
              <div className="leading-tight text-left">
                <div className="font-quicksand text-2xl font-bold tracking-tight text-foreground">
                  Vant
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground mt-0.5">
                  Visionary Analytics &amp; Network Tracker
                </div>
              </div>
            </div>

            <Outlet />
          </div>
        </div>
      </main>

      <Toaster richColors closeButton position="bottom-right" />
    </div>
  )
}
