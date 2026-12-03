import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Cpu,
  Droplets,
  Globe,
  Layers,
  Leaf,
  Lock,
  Map,
  Radio,
  ScanSearch,
  ShieldCheck,
  Sprout,
  Waves,
  X,
} from 'lucide-react'
import logo from '../assets/agrisense-logo.jpg'
import heroSmartFarmImg from '../assets/hero-smart-farm.jpg'
import farmerAdvisoryImg from '../assets/farmer-advisory-tablet.jpg'
import iotHardwareImg from '../assets/iot-sensor-hardware.jpg'
import environmentFieldImg from '../assets/environment-weather-field.jpg'
import { zones } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
import type { LanguageCode } from '../types'
import PhotoFieldTwin from '../components/visuals/PhotoFieldTwin'
import AuthPanel from '../components/auth/AuthPanel'

const capabilities = [
  { icon: Map, title: 'Digital Field Twin', text: 'Inspect crop rows, zone moisture levels, sensor posts, and drip pipelines on real aerial field views.' },
  { icon: Cpu, title: 'Edge AI Inference', text: 'Runs lightweight crop and irrigation inference locally in 18 ms with 72-hour offline autonomy.' },
  { icon: Droplets, title: 'Precision Irrigation', text: 'Automated and manual demo schedules triggered only when root-zone moisture crosses crop thresholds.' },
  { icon: ScanSearch, title: 'Disease Detection Demo', text: 'Upload or test crop leaf imagery to preview simulated symptom classification and care tips.' },
  { icon: Waves, title: 'Water Intelligence', text: 'Compare actual drip volumes against fixed-timer baselines to quantify water conservation.' },
  { icon: Globe, title: 'Multilingual Advisory', text: 'Farmer-friendly guidance delivered in English, Tamil, and Hindi for smallholder accessibility.' },
]

const architectureLayers = [
  { layer: '01 · Sensing Layer', title: 'Multi-Depth IoT Field Nodes', desc: 'LoRaWAN soil moisture, temperature, pH, EC, PAR light, and crop canopy camera sensors.' },
  { layer: '02 · Edge AI Layer', title: 'Local Gateway Intelligence', desc: 'AgriEdge-GW01 processes telemetry locally so irrigation decisions work even during cloud outages.' },
  { layer: '03 · Decision Engine', title: 'Explainable Crop & Water Logic', desc: 'Every Irrigate, Hold, or Delay decision surfaces human-readable factor weights and confidence.' },
  { layer: '04 · SaaS Experience', title: 'Digital Twin & Farmer Portal', desc: 'Interactive plot monitoring, What-if simulation, CSV reporting, and multilingual farmer chat.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { authUser, isAuthenticated, logout, settings, setLanguage } = useAppContext()
  const t = useT()
  const [heroZoneId, setHeroZoneId] = useState('z3')
  const [loginOpen, setLoginOpen] = useState(false)

  const selectedHeroZone = zones.find((z) => z.id === heroZoneId) ?? zones[0]

  return (
    <div className="min-h-screen bg-white text-ink">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-3">
            <img src={logo} alt="AgriSense-AI" className="h-10 w-auto rounded-lg object-contain" />
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink/75 md:flex" aria-label="Landing">
            <a href="#home" className="hover:text-forest">{t.landing.navHome}</a>
            <a href="#platform" className="hover:text-forest">{t.landing.navPlatform}</a>
            <a href="#technology" className="hover:text-forest">{t.landing.navTechnology}</a>
            <a href="#features" className="hover:text-forest">{t.landing.navFeatures}</a>
            <a href="#about" className="hover:text-forest">{t.landing.navAbout}</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-2.5">
            <label className="inline-flex items-center gap-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-xs font-medium text-ink">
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
            {isAuthenticated && authUser ? (
              <>
                <span className="hidden rounded-xl bg-sage-light px-3 py-1.5 text-xs font-semibold text-forest sm:inline-block">
                  {authUser.farmerName} ({authUser.authProvider === 'google' ? 'Google' : 'Account'})
                </span>
                <button type="button" onClick={logout} className="btn py-2 text-xs sm:text-sm">
                  {t.common.signOut}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setLoginOpen(true)} className="btn py-2 text-xs sm:text-sm">
                {t.landing.login}
              </button>
            )}
            <Link to="/dashboard" className="btn-primary py-2 text-xs sm:text-sm">
              {t.landing.exploreDashboard} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden border-b border-ink/10 pb-16 pt-10 sm:pt-14 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest shadow-soft">
              <span className="h-2 w-2 rounded-full bg-lime" /> {t.landing.badge}
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-forest sm:text-5xl lg:text-6xl">
              {t.landing.heroLine1}
              <br />
              {t.landing.heroLine2}
              <br />
              <span className="text-ink">{t.landing.heroLine3}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
              {t.landing.heroDesc}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/dashboard" className="btn-primary px-6 py-3 text-sm">
                {t.landing.explorePlatform} <ArrowRight size={16} />
              </Link>
              <a href="#technology" className="btn px-6 py-3 text-sm">
                {t.landing.discoverTech}
              </a>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-forest">24%</p>
                <p className="text-xs text-ink/60">{t.landing.statWaterSaved}</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-forest">18 ms</p>
                <p className="text-xs text-ink/60">{t.landing.statLatency}</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-forest">72 h</p>
                <p className="text-xs text-ink/60">{t.landing.statOffline}</p>
              </div>
            </div>
          </motion.div>

          {/* Real Smart Farm Photography + Interactive Telemetry Pins */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative lg:col-span-7"
          >
            <PhotoFieldTwin
              zones={zones}
              selectedId={heroZoneId}
              onSelect={setHeroZoneId}
              imageSrc={heroSmartFarmImg}
              title="Live Smart Farm Overview (Demo Preview)"
              subtitle="Click any field zone marker to inspect simulated IoT probe readings"
              allowSchematicToggle={false}
              heightClass="h-[340px] sm:h-[420px]"
            />

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="card flex items-center gap-3 p-3.5">
                <span className="rounded-xl bg-sage-light p-2 text-forest"><Radio size={17} /></span>
                <div>
                  <p className="text-[11px] text-ink/55">Selected Zone (Demo)</p>
                  <p className="text-sm font-bold">{selectedHeroZone.name} · {selectedHeroZone.moisture}% VWC</p>
                </div>
              </div>
              <div className="card flex items-center gap-3 p-3.5">
                <span className="rounded-xl bg-sage-light p-2 text-forest"><Cpu size={17} /></span>
                <div>
                  <p className="text-[11px] text-ink/55">Edge AI Status</p>
                  <p className="text-sm font-bold">AgriEdge-GW01 · Active</p>
                </div>
              </div>
              <div className="card flex items-center gap-3 p-3.5">
                <span className="rounded-xl bg-lime/40 p-2 text-forest"><Sprout size={17} /></span>
                <div>
                  <p className="text-[11px] text-ink/55">Crop Health Index</p>
                  <p className="text-sm font-bold">92 / 100 · Flowering</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Section with Real Farmer Photography */}
      <section id="about" className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-ink/10 bg-forest shadow-elevated">
              <img src={farmerAdvisoryImg} alt="Farmer inspecting healthy green crop rows with digital tablet" className="h-[360px] w-full object-cover sm:h-[420px]" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">{t.landing.aboutLabel}</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
              {t.landing.aboutTitle}
            </h2>
            <p className="mt-4 leading-relaxed text-ink/70">
              {t.landing.aboutDesc}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card p-4">
                <Leaf size={18} className="text-forest" />
                <p className="mt-2 font-semibold">Explainable Recommendations</p>
                <p className="mt-1 text-xs text-ink/65">Every watering action explains moisture deficit, weather heat load, and stage priority.</p>
              </div>
              <div className="card p-4">
                <ShieldCheck size={18} className="text-forest" />
                <p className="mt-2 font-semibold">Transparent Simulation</p>
                <p className="mt-1 text-xs text-ink/65">All frontend charts, AI diagnostics, and valve controls are clearly marked as demonstration models.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Capabilities */}
      <section id="platform" className="border-y border-ink/10 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="features" className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">{t.landing.capabilitiesLabel}</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              {t.landing.capabilitiesTitle}
            </h2>
            <p className="mt-3 text-ink/65">
              Navigate seamlessly from aerial field monitoring to soil moisture profiles, What-if scenario testing, and multilingual farmer guidance.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap) => (
              <div key={cap.title} className="card p-6 transition hover:-translate-y-0.5 hover:border-forest/30">
                <span className="inline-flex rounded-xl bg-sage-light p-3 text-forest"><cap.icon size={20} /></span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{cap.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{cap.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How the System Works & Four-Layer Architecture + Real Hardware Visual */}
      <section id="technology" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">{t.landing.techLabel}</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{t.landing.techTitle}</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {architectureLayers.map((item) => (
                  <div key={item.layer} className="card p-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1 text-[11px] font-bold text-forest">
                      <Layers size={12} /> {item.layer}
                    </span>
                    <h3 className="mt-3 font-display text-base font-bold">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/65">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-elevated">
                <img src={iotHardwareImg} alt="Solar-powered agricultural IoT soil sensor post in field" className="h-[340px] w-full object-cover" />
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest">Field Hardware Node Concept</p>
                  <p className="mt-1 text-sm text-ink/70">Solar-powered LoRaWAN soil moisture & microclimate telemetry reporting to the local Edge AI gateway.</p>
                  <Link to="/dashboard/devices" className="btn mt-4 w-full text-xs">
                    Inspect Device Fleet <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainability & Project Impact Banner with Real Field Background */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-forest p-8 text-white shadow-elevated sm:p-12">
          <img src={environmentFieldImg} alt="Sunlit green agricultural field" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#134E2B]/95 via-[#1B6B3A]/85 to-[#1B6B3A]/70" />
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-lime backdrop-blur-sm">
                <Activity size={14} /> Precision Irrigation & Sustainability Impact (Demo Estimates)
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
                {t.landing.impactTitle}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Explore the complete interactive farmer dashboard, aerial field monitor, simulated AI disease detection, and multilingual advisory tools built for this final-year project.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-lime">{t.landing.openDashboard} <ArrowRight size={16} /></Link>
                <Link to="/dashboard/what-if-simulator" className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20">
                  {t.landing.launchSimulator}
                </Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <p className="font-display text-3xl font-extrabold text-lime">3,220 L</p>
                <p className="mt-1 text-xs text-white/80">Weekly water saved vs. fixed timer baseline (demo)</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <p className="font-display text-3xl font-extrabold text-lime">3 Languages</p>
                <p className="mt-1 text-xs text-white/80">English, Tamil, and Hindi farmer advisory</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink/10 bg-[#134E2B] py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <p className="font-display text-xl font-bold text-lime">AgriSense-AI</p>
            <p className="mt-2 max-w-md text-sm text-white/75">
              IoT–Edge AI Integrated Smart Crop Advisory and Autonomous Precision Irrigation System. Frontend demonstration platform using simulated telemetry.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Monitoring</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li><Link to="/dashboard" className="hover:text-lime">Dashboard Home</Link></li>
              <li><Link to="/dashboard/digital-field" className="hover:text-lime">Digital Field</Link></li>
              <li><Link to="/dashboard/soil-monitoring" className="hover:text-lime">Soil Monitoring</Link></li>
              <li><Link to="/dashboard/disease-detection" className="hover:text-lime">Disease Detection</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Management</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li><Link to="/dashboard/irrigation-decisions" className="hover:text-lime">Irrigation Decisions</Link></li>
              <li><Link to="/dashboard/what-if-simulator" className="hover:text-lime">What-if Simulator</Link></li>
              <li><Link to="/dashboard/farmer-advisory" className="hover:text-lime">Farmer Advisory</Link></li>
              <li><Link to="/dashboard/reports" className="hover:text-lime">Reports & CSV Export</Link></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs text-white/55 sm:px-6 lg:px-8">
          AgriSense-AI Final-Year Major Project · All sensor readings, AI predictions, and irrigation controls on this site are simulated frontend demonstrations.
        </div>
      </footer>

      {/* Account & Google Sign-In Modal */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
          <div className="card max-h-[92vh] w-full max-w-md overflow-y-auto p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-sage-light p-2 text-forest"><Lock size={16} /></span>
                <h2 className="font-display text-lg font-bold">Sign In to AgriSense-AI</h2>
              </div>
              <button type="button" onClick={() => setLoginOpen(false)} className="rounded-lg p-1.5 hover:bg-sage-light" aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <p className="mt-1 mb-4 text-xs text-ink/60">
              Continue with Google or sign in / register with your farmer account.
            </p>
            <AuthPanel
              onSuccess={() => {
                setLoginOpen(false)
                navigate('/dashboard')
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
