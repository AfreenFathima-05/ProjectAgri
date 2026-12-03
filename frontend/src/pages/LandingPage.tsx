import { lazy, useState } from 'react'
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
import tomatoCanopy from '../assets/crop-tomato-canopy.svg'
import { zones } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import FieldMap from '../components/field/FieldMap'
import SceneWrapper from '../components/three/SceneWrapper'

const DigitalFarm3D = lazy(() => import('../components/three/DigitalFarm3D'))

const capabilities = [
  { icon: Map, title: '3D Digital Field Twin', text: 'Inspect crop rows, zone moisture levels, sensor posts, and drip pipelines in real-time simulated 3D.' },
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
  { layer: '04 · SaaS Experience', title: 'Digital Twin & Farmer Portal', desc: 'Interactive 3D plots, What-if simulation, CSV reporting, and multilingual farmer chat.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { settings, updateSettings, pushToast } = useAppContext()
  const [heroZoneId, setHeroZoneId] = useState('z3')
  const [loginOpen, setLoginOpen] = useState(false)
  const [demoName, setDemoName] = useState(settings.farmerName)
  const [demoFarm, setDemoFarm] = useState(settings.farmName)

  const selectedHeroZone = zones.find((z) => z.id === heroZoneId) ?? zones[0]

  const handleDemoLogin = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings({ farmerName: demoName.trim() || 'Karthik Rajan', farmName: demoFarm.trim() || 'North Plot Demo Farm' })
    setLoginOpen(false)
    pushToast('Signed into Demo Farmer Workspace')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-3">
            <img src={logo} alt="AgriSense-AI" className="h-10 w-auto rounded-lg object-contain" />
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink/75 md:flex" aria-label="Landing">
            <a href="#home" className="hover:text-forest">Home</a>
            <a href="#platform" className="hover:text-forest">Platform</a>
            <a href="#technology" className="hover:text-forest">Technology</a>
            <a href="#features" className="hover:text-forest">Features</a>
            <a href="#about" className="hover:text-forest">About</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => setLoginOpen(true)} className="btn py-2 text-xs sm:text-sm">
              Login
            </button>
            <Link to="/dashboard" className="btn-primary py-2 text-xs sm:text-sm">
              Explore Dashboard <ArrowRight size={15} />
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
              <span className="h-2 w-2 rounded-full bg-lime" /> IoT–Edge AI Precision Agriculture
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-forest sm:text-5xl lg:text-6xl">
              Grow Smarter.
              <br />
              Farm Better.
              <br />
              <span className="text-ink">Waste Less.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
              An intelligent agricultural platform combining AI, IoT soil telemetry, and precision irrigation to support sustainable farming for smallholder growers.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/dashboard" className="btn-primary px-6 py-3 text-sm">
                Explore Platform <ArrowRight size={16} />
              </Link>
              <a href="#technology" className="btn px-6 py-3 text-sm">
                Discover Technology
              </a>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-forest">24%</p>
                <p className="text-xs text-ink/60">Simulated water saved</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-forest">18 ms</p>
                <p className="text-xs text-ink/60">Edge AI latency</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-forest">72 h</p>
                <p className="text-xs text-ink/60">Offline autonomy</p>
              </div>
            </div>
          </motion.div>

          {/* Immersive 3D Digital Farm Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative lg:col-span-7"
          >
            <SceneWrapper
              title="Interactive 3D Digital Farm Preview (Demo)"
              subtitle="Click any zone or drag to orbit · simulated sensor beacons & drip lines"
              heightClass="h-[360px] sm:h-[440px]"
              fallback={<FieldMap zones={zones} selectedId={heroZoneId} onSelect={setHeroZoneId} />}
            >
              <DigitalFarm3D zones={zones} selectedId={heroZoneId} onSelect={setHeroZoneId} autoRotate />
            </SceneWrapper>

            {/* Floating telemetry summary bar */}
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

      {/* About Section with Editorial Botanical Composition */}
      <section id="about" className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-ink/10 bg-forest shadow-elevated">
              <img src={tomatoCanopy} alt="AgriSense-AI healthy tomato canopy illustration" className="h-auto w-full object-cover" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">About AgriSense-AI</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
              Designed for smallholder resilience, from root zone to edge gateway.
            </h2>
            <p className="mt-4 leading-relaxed text-ink/70">
              Conventional timer-based irrigation wastes water during humid evenings and leaves sensitive flowering crops under-watered during heat spikes. AgriSense-AI fuses continuous IoT soil sensing with Edge AI decision rules so every drop is justified, explainable, and resilient even when rural internet drops.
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
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">Platform Capabilities</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Fifteen integrated modules built around field clarity.
            </h2>
            <p className="mt-3 text-ink/65">
              Navigate seamlessly from 3D digital twin visualization to soil cross-sections, What-if scenario testing, and multilingual farmer guidance.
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

      {/* How the System Works & Four-Layer Architecture */}
      <section id="technology" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest">How The Technology Works</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">Four-Layer IoT & Edge AI Architecture</h2>
            </div>
            <Link to="/dashboard/soil-monitoring" className="btn text-xs">
              Inspect 3D Soil Cross-Section <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {architectureLayers.map((item) => (
              <div key={item.layer} className="card flex flex-col justify-between p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1 text-[11px] font-bold text-forest">
                    <Layers size={12} /> {item.layer}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-ink/65">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sustainability & Project Impact Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="overflow-hidden rounded-3xl bg-forest p-8 text-white shadow-elevated sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-lime">
                <Activity size={14} /> Precision Irrigation & Sustainability Impact (Demo Estimates)
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
                Cut water waste while protecting yield during sensitive growth stages.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Explore the complete interactive farmer dashboard, 3D field visualizations, simulated AI disease detection, and multilingual advisory tools built for this final-year project.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-lime">Open Farmer Dashboard <ArrowRight size={16} /></Link>
                <Link to="/dashboard/what-if-simulator" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                  Launch What-if Simulator
                </Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl bg-white/10 p-5">
                <p className="font-display text-3xl font-extrabold text-lime">3,220 L</p>
                <p className="mt-1 text-xs text-white/75">Weekly water saved vs. fixed timer baseline (demo)</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-5">
                <p className="font-display text-3xl font-extrabold text-lime">3 Languages</p>
                <p className="mt-1 text-xs text-white/75">English, Tamil, and Hindi farmer advisory</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink/10 bg-[#123C2D] py-12 text-white">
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
              <li><Link to="/dashboard/digital-field" className="hover:text-lime">3D Digital Field</Link></li>
              <li><Link to="/dashboard/soil-monitoring" className="hover:text-lime">Soil Cross-Section</Link></li>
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

      {/* Demo Login Modal */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-sage-light p-2 text-forest"><Lock size={16} /></span>
                <h2 className="font-display text-lg font-bold">Demo Workspace Sign-In</h2>
              </div>
              <button type="button" onClick={() => setLoginOpen(false)} className="rounded-lg p-1.5 hover:bg-sage-light" aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 text-xs text-ink/60">
              Enter your name and farm label to personalize the local demonstration workspace (saved in browser localStorage).
            </p>
            <form onSubmit={handleDemoLogin} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="demo-name">Farmer Name</label>
                <input id="demo-name" className="input-field" value={demoName} onChange={(e) => setDemoName(e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="demo-farm">Farm Name</label>
                <input id="demo-farm" className="input-field" value={demoFarm} onChange={(e) => setDemoFarm(e.target.value)} required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setLoginOpen(false)} className="btn">Cancel</button>
                <button type="submit" className="btn-primary">Enter Dashboard</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
