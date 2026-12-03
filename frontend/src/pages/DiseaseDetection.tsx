import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ImagePlus, Loader2, ScanSearch, Upload } from 'lucide-react'
import earlyBlightImg from '../assets/leaf-early-blight.svg'
import healthyLeafImg from '../assets/leaf-healthy.svg'
import mildewLeafImg from '../assets/leaf-powdery-mildew.svg'
import { initialDiseaseScans } from '../data/mockData'
import { useAppContext } from '../context/AppContext'
import type { DiseaseScan } from '../types'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'

const samplePresets = [
  {
    id: 'preset-blight',
    label: 'Tomato Leaf · Early Blight Sample',
    url: earlyBlightImg,
    result: {
      cropName: 'Tomato (Demo Sample)',
      disease: 'Early Blight (Alternaria solani — Simulated)',
      confidence: 91,
      severity: 'Moderate' as const,
      status: 'warning' as const,
      symptoms: [
        'Concentric brown target-like lesions visible on lamina.',
        'Chlorotic yellow halo surrounding older spots.',
      ],
      recommendations: [
        'Remove lower heavily spotted leaves to slow spore spread.',
        'Keep drip irrigation strictly at root level to avoid wet foliage.',
        'Consult an agricultural extension officer before spray treatment.',
      ],
    },
  },
  {
    id: 'preset-healthy',
    label: 'Tomato Leaf · Healthy Sample',
    url: healthyLeafImg,
    result: {
      cropName: 'Tomato (Demo Sample)',
      disease: 'Healthy Foliage — No Disease Detected (Simulated)',
      confidence: 96,
      severity: 'Low' as const,
      status: 'good' as const,
      symptoms: ['Uniform deep-green leaf surface.', 'No fungal lesions or necrotic edges detected.'],
      recommendations: ['Continue balanced drip scheduling and weekly field scouting.'],
    },
  },
  {
    id: 'preset-mildew',
    label: 'Chilli Leaf · Powdery Mildew Sample',
    url: mildewLeafImg,
    result: {
      cropName: 'Chilli Pepper (Demo Sample)',
      disease: 'Powdery Mildew (Leveillula taurica — Simulated)',
      confidence: 87,
      severity: 'Moderate' as const,
      status: 'warning' as const,
      symptoms: ['Pale powdery fungal patches across upper leaf surface.', 'Slight upward curling along leaf margins.'],
      recommendations: [
        'Improve canopy spacing and morning airflow.',
        'Monitor Zone B2 microclimate humidity levels.',
      ],
    },
  },
]

export default function DiseaseDetection() {
  const { pushToast } = useAppContext()
  const [previewUrl, setPreviewUrl] = useState<string>(earlyBlightImg)
  const [fileName, setFileName] = useState<string>('tomato-early-blight-sample.svg')
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-blight')
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [history, setHistory] = useState<DiseaseScan[]>(initialDiseaseScans)
  const [activeResult, setActiveResult] = useState<DiseaseScan>(initialDiseaseScans[0])

  const handleFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result)
        setFileName(file.name)
        setSelectedPresetId('custom')
        pushToast(`Loaded image: ${file.name}`, 'info')
      }
    }
    reader.readAsDataURL(file)
  }

  const runAnalysis = () => {
    setAnalyzing(true)
    setProgress(15)
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) {
          clearInterval(timer)
          return 95
        }
        return p + 25
      })
    }, 180)

    setTimeout(() => {
      clearInterval(timer)
      setProgress(100)
      setAnalyzing(false)
      const matched = samplePresets.find((s) => s.id === selectedPresetId)
      const base = matched ? matched.result : samplePresets[0].result
      const newScan: DiseaseScan = {
        id: `scan-${Date.now()}`,
        timestamp: 'Just now',
        imageName: fileName,
        imageUrl: previewUrl,
        ...base,
      }
      setActiveResult(newScan)
      setHistory((prev) => [newScan, ...prev])
      pushToast('Simulated leaf analysis complete')
    }, 900)
  }

  return (
    <>
      <PageHeader
        title="AI Disease Detection (Demo)"
        description="Upload a leaf photo or choose a sample specimen to preview a simulated plant health screening workflow."
      />

      <div className="mb-5">
        <DemoNote>
          <strong>Frontend Simulation Only:</strong> No real computer-vision model or clinical diagnosis is connected. Always verify plant diseases with an agronomist.
        </DemoNote>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Upload & Preview Column */}
        <section className="card card-pad lg:col-span-6">
          <h2 className="font-display text-lg font-bold">Upload or select leaf sample</h2>
          <p className="mt-1 text-xs text-ink/60">Drag and drop an image file or select a built-in demo specimen.</p>

          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const file = e.dataTransfer.files?.[0]
              if (file) handleFile(file)
            }}
            className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest/25 bg-ivory p-6 text-center transition hover:border-forest/50 hover:bg-sage-light/60"
          >
            <Upload size={24} className="text-forest" />
            <span className="mt-2 text-sm font-semibold text-ink">Drag & drop leaf image, or click to browse</span>
            <span className="mt-1 text-xs text-ink/55">Supports JPG, PNG, SVG (stays locally in your browser)</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
          </label>

          {/* Preset Specimen Selector */}
          <div className="mt-4 flex flex-wrap gap-2">
            {samplePresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreviewUrl(p.url)
                  setFileName(p.label)
                  setSelectedPresetId(p.id)
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  selectedPresetId === p.id ? 'border-forest bg-forest text-white' : 'border-ink/15 bg-white hover:bg-sage-light'
                }`}
              >
                <ImagePlus size={12} className="mr-1 inline" />
                {p.label.split('·')[1]?.trim() ?? p.label}
              </button>
            ))}
          </div>

          {/* Image Preview */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-ivory">
            <img src={previewUrl} alt={fileName} className="h-56 w-full object-contain p-2" />
            <div className="flex items-center justify-between border-t border-ink/10 bg-white px-4 py-2.5 text-xs">
              <span className="truncate font-medium text-ink/75">{fileName}</span>
              <button type="button" onClick={runAnalysis} disabled={analyzing} className="btn-primary py-1.5 text-xs disabled:opacity-60">
                {analyzing ? <><Loader2 size={14} className="animate-spin" /> Analyzing…</> : <><ScanSearch size={14} /> Analyze Image (Demo)</>}
              </button>
            </div>
          </div>

          {analyzing && (
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs text-ink/60">
                <span>Simulating feature extraction…</span>
                <span>{progress}%</span>
              </div>
              <Meter value={progress} status="info" label="Analysis progress" />
            </div>
          )}
        </section>

        {/* Simulated Diagnosis Result Card */}
        <section className="card card-pad lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Simulated Diagnosis Result</h2>
            <StatusBadge status={activeResult.status}>Demo Result · {activeResult.severity} Severity</StatusBadge>
          </div>

          <div className="mt-4 rounded-2xl bg-ivory p-4">
            <p className="text-xs font-medium text-ink/55">{activeResult.cropName}</p>
            <p className="mt-1 font-display text-xl font-bold text-ink">{activeResult.disease}</p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-ink/60">Simulated confidence score</span>
                <span className="font-bold text-forest">{activeResult.confidence}%</span>
              </div>
              <Meter value={activeResult.confidence} status={activeResult.status} label="Confidence score" />
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-bold text-ink">Visible Symptoms (Illustrative)</h3>
            <ul className="mt-2 space-y-2">
              {activeResult.symptoms.map((sym) => (
                <li key={sym} className="flex items-start gap-2 text-sm text-ink/75">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amberish" />
                  {sym}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-bold text-ink">Recommended Care Actions</h3>
            <ul className="mt-2 space-y-2">
              {activeResult.recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-sm text-ink/75">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-forest" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Previous Analysis History */}
      <section className="card card-pad mt-5">
        <h2 className="font-display text-lg font-bold">Previous Demo Analyses</h2>
        <div className="mt-3 divide-y divide-ink/10">
          {history.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold text-ink">{item.disease}</p>
                <p className="text-xs text-ink/55">{item.cropName} · {item.imageName} · {item.timestamp}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-ink/70">{item.confidence}% confidence</span>
                <button type="button" onClick={() => setActiveResult(item)} className="btn py-1 text-xs">Inspect</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
