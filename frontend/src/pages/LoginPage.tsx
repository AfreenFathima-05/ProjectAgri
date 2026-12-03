import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Globe } from 'lucide-react'
import logo from '../assets/agrisense-logo.jpg'
import heroSmartFarmImg from '../assets/hero-smart-farm.jpg'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { LanguageCode } from '../types'
import AuthPanel from '../components/auth/AuthPanel'

export default function LoginPage() {
  const navigate = useNavigate()
  const { settings, setLanguage } = useAppContext()
  const t = useT()

  return (
    <div className="min-h-screen bg-white text-ink lg:grid lg:grid-cols-12">
      {/* Left Brand Editorial Panel */}
      <div className="relative hidden overflow-hidden bg-forest text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img src={heroSmartFarmImg} alt="Smart farm sunrise rows" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#134E2B] via-[#1B6B3A]/70 to-[#1B6B3A]/55" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25">
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <span className="rounded-full bg-lime px-3 py-1 text-[11px] font-bold text-ink">AgriSense-AI SaaS</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Grow Smarter.
            <br />
            Farm Better.
            <br />
            <span className="text-lime">Waste Less.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/85">
            Sign in with your AgriSense-AI account or continue with Google to access your farm zones, IoT sensor analytics, and precision irrigation advisor.
          </p>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="AgriSense-AI" className="h-9 w-auto rounded-lg object-contain" />
            </Link>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1 text-xs font-medium text-ink">
                <Globe size={13} className="text-forest" />
                <select
                  aria-label="Language"
                  value={settings.language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="bg-transparent text-xs font-medium focus:outline-none"
                >
                  <option value="en">EN</option>
                  <option value="ta">தமிழ்</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </label>
              <Link to="/" className="text-xs font-semibold text-forest hover:underline lg:hidden">
                ← {t.landing.navHome}
              </Link>
            </div>
          </div>

          <div className="card p-6 sm:p-7">
            <h2 className="font-display text-2xl font-bold text-ink">{t.auth.welcomeTitle}</h2>
            <p className="mt-1 mb-5 text-xs text-ink/60">
              {t.auth.welcomeSub}
            </p>
            <AuthPanel onSuccess={() => navigate('/dashboard')} />
          </div>
        </div>
      </div>
    </div>
  )
}
