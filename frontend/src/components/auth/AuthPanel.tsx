import { useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail, Sprout, User } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'
import { useT } from '../../utils/i18n'

interface Props {
  onSuccess?: () => void
}

const demoGoogleAccounts = [
  { name: 'Karthik Rajan', email: 'karthik.rajan@gmail.com' },
  { name: 'Afreen Fathima', email: 'afreen.agri@gmail.com' },
]

export default function AuthPanel({ onSuccess }: Props) {
  const { loginWithAccount, registerAccount, loginWithGoogle } = useAppContext()
  const t = useT()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [googlePickerOpen, setGooglePickerOpen] = useState(false)

  const [farmerName, setFarmerName] = useState('')
  const [farmName, setFarmName] = useState('North Plot Demo Farm')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [googleName, setGoogleName] = useState('')
  const [googleEmail, setGoogleEmail] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'login') {
        await loginWithAccount({ email: email.trim(), password })
      } else {
        await registerAccount({
          farmerName: farmerName.trim(),
          email: email.trim(),
          password,
          farmName: farmName.trim(),
        })
      }
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleAccountSelect = async (selectedName: string, selectedEmail: string) => {
    setError(null)
    setLoading(true)
    try {
      await loginWithGoogle({ farmerName: selectedName, email: selectedEmail })
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Continue with Google Button */}
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setError(null)
          setGooglePickerOpen((v) => !v)
        }}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-sage-light disabled:opacity-60"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
        </svg>
        {t.auth.continueGoogle}
      </button>

      {/* Google Account Picker (Demo / Dev Flow when VITE_GOOGLE_CLIENT_ID is not configured) */}
      {googlePickerOpen && (
        <div className="mt-3 rounded-2xl border border-forest/20 bg-ivory p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
            {t.auth.googlePickerTitle}
          </p>
          <p className="mt-0.5 text-[11px] text-ink/60">
            {t.auth.googlePickerDesc}
          </p>
          <div className="mt-2.5 space-y-2">
            {demoGoogleAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => handleGoogleAccountSelect(acc.name, acc.email)}
                className="flex w-full items-center gap-3 rounded-xl border border-ink/10 bg-white px-3 py-2 text-left transition hover:border-forest/40 hover:bg-sage-light/60"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-xs font-bold text-lime">
                  {acc.name[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink">{acc.name}</p>
                  <p className="truncate text-[11px] text-ink/60">{acc.email}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-3 border-t border-ink/10 pt-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-ink/70">{t.auth.customGoogleLabel}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder={t.auth.fullName}
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                className="input-field py-1.5 text-xs"
              />
              <input
                type="email"
                placeholder="you@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="input-field py-1.5 text-xs"
              />
            </div>
            <button
              type="button"
              disabled={loading || !googleEmail.includes('@')}
              onClick={() =>
                handleGoogleAccountSelect(
                  googleName.trim() || googleEmail.split('@')[0],
                  googleEmail.trim(),
                )
              }
              className="btn-primary mt-2 w-full py-1.5 text-xs disabled:opacity-50"
            >
              {t.auth.signInCustomGoogle}
            </button>
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-ink/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">{t.auth.orUseAccount}</span>
        <div className="h-px flex-1 bg-ink/10" />
      </div>

      {/* Mode Switch Tabs */}
      <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-ivory p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login')
            setError(null)
          }}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            mode === 'login' ? 'bg-forest text-white shadow-sm' : 'text-ink/65 hover:text-ink'
          }`}
        >
          {t.auth.signInTab}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register')
            setError(null)
          }}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            mode === 'register' ? 'bg-forest text-white shadow-sm' : 'text-ink/65 hover:text-ink'
          }`}
        >
          {t.auth.createAccountTab}
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-3 rounded-xl border border-clay/30 bg-clay/10 px-3.5 py-2.5 text-xs font-medium text-clay">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'register' && (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="auth-name">{t.auth.fullName}</label>
              <div className="relative">
                <User size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
                <input
                  id="auth-name"
                  className="input-field pl-9"
                  placeholder="Karthik Rajan"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="auth-farm">{t.auth.farmName}</label>
              <div className="relative">
                <Sprout size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
                <input
                  id="auth-farm"
                  className="input-field pl-9"
                  placeholder="North Plot Farm"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="auth-email">{t.auth.emailAddress}</label>
          <div className="relative">
            <Mail size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              id="auth-email"
              type="email"
              className="input-field pl-9"
              placeholder="farmer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="auth-password">{t.auth.password}</label>
          <div className="relative">
            <Lock size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              minLength={6}
              className="input-field pl-9 pr-10"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45 hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 disabled:opacity-60">
          {loading ? (
            <><Loader2 size={15} className="animate-spin" /> {t.auth.pleaseWait}</>
          ) : mode === 'login' ? (
            t.auth.signInBtn
          ) : (
            t.auth.createBtn
          )}
        </button>
      </form>
    </div>
  )
}
