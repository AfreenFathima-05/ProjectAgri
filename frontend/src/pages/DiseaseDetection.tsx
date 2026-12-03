import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ImagePlus, Loader2, ScanSearch, Trash2, Upload } from 'lucide-react'
import earlyBlightImg from '../assets/disease-leaf-blight.jpg'
import healthyLeafImg from '../assets/disease-leaf-healthy.jpg'
import tomatoCanopyImg from '../assets/crop-tomato-leaves.jpg'
import { initialDiseaseScans } from '../data/mockData'
import { deleteDiseaseScanApi, getDiseaseHistoryApi, scanDiseaseImageApi } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAppContext } from '../context/AppContext'
import { useT } from '../utils/i18n'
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
      symptoms: ['Uniform deep-green leaf surface.', 'No fungal lesions detected.'],
      recommendations: ['Continue balanced drip scheduling and weekly field scouting.'],
    },
  },
  {
    id: 'preset-canopy',
    label: 'Tomato Canopy · Mild Moisture Check',
    url: tomatoCanopyImg,
    result: {
      cropName: 'Tomato Canopy (Demo Sample)',
      disease: 'Healthy Fruiting Canopy — Minor Moisture Watch (Simulated)',
      confidence: 88,
      severity: 'Low' as const,
      status: 'info' as const,
      symptoms: ['Dense green foliage with developing fruit clusters.'],
      recommendations: ['Maintain early morning drip timing to avoid midday heat curl.'],
    },
  },
]

export default function DiseaseDetection() {
  const { pushToast, isBackendSession } = useAppContext()
  const t = useT()
  const [previewUrl, setPreviewUrl] = useState<string>(earlyBlightImg)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState<string>('disease-leaf-blight.jpg')
  const [cropName, setCropName] = useState('Tomato')
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-blight')
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [guestHistory, setGuestHistory] = useState<DiseaseScan[]>(initialDiseaseScans)
  const [activeResult, setActiveResult] = useState<(DiseaseScan & { modelConfigured?: boolean }) | null>(null)

  const { data: backendHistory, reload } = useAsync(async () => {
    if (!isBackendSession) return [] as DiseaseScan[]
    const res = await getDiseaseHistoryApi()
    return res.data.map((s) => ({
      id: s._id,
      timestamp: new Date(s.scannedAt).toLocaleString(),
      imageName: s.imageName,
      imageUrl: s.imageUrl,
      cropName: s.cropName,
      disease: s.disease,
      confidence: s.confidence ?? 0,
      severity: s.severity === 'Unknown' ? 'Low' : s.severity,
      status: s.status,
      symptoms: s.symptoms,
      recommendations: s.recommendations,
    }))
  }, [isBackendSession])

  const history = isBackendSession ? (backendHistory ?? []) : guestHistory
  const displayedResult = activeResult ?? history[0] ?? initialDiseaseScans[0]

  const handleFile = (file: File) => {
    setSelectedFile(file)
    setFileName(file.name)
    setSelectedPresetId('custom')
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result)
        pushToast(`Loaded image: ${file.name}`, 'info')
      }
    }
    reader.readAsDataURL(file)
  }

  const runAnalysis = async () => {
    setAnalyzing(true)
    setProgress(25)

    // Real backend multipart upload when signed in & user chose an uploaded file
    if (isBackendSession && selectedFile) {
      try {
        const fd = new FormData()
        fd.append('image', selectedFile)
        fd.append('cropName', cropName || 'Tomato')
        setProgress(65)
        const res = await scanDiseaseImageApi(fd)
        setProgress(100)
        const s = res.data
        const mapped: DiseaseScan & { modelConfigured?: boolean } = {
          id: s._id,
          timestamp: new Date(s.scannedAt).toLocaleString(),
          imageName: s.imageName,
          imageUrl: previewUrl,
          cropName: s.cropName,
          disease: s.disease,
          confidence: s.confidence ?? 0,
          severity: s.severity === 'Unknown' ? 'Low' : s.severity,
          status: s.status,
          symptoms: s.symptoms,
          recommendations: s.recommendations,
          modelConfigured: s.modelConfigured,
        }
        setActiveResult(mapped)
        pushToast(res.message, s.modelConfigured ? 'success' : 'info')
        reload()
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Upload failed', 'warning')
      } finally {
        setAnalyzing(false)
      }
      return
    }

    // Frontend specimen demo fallback (sample presets or guest mode)
    setTimeout(() => {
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
      if (!isBackendSession) setGuestHistory((prev) => [newScan, ...prev])
      pushToast('Simulated leaf specimen screening complete', 'info')
    }, 600)
  }

  const handleDeleteScan = async (id: string) => {
    if (!isBackendSession) return
    try {
      await deleteDiseaseScanApi(id)
      pushToast('Scan record deleted from MongoDB', 'info')
      if (activeResult?.id === id) setActiveResult(null)
      reload()
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete scan', 'warning')
    }
  }

  return (
    <>
      <PageHeader title={t.pages.diseaseTitle} description={t.pages.diseaseDesc} />

      <div className="mb-5">
        <DemoNote>
          {isBackendSession
            ? 'Uploading a JPG/PNG/WEBP file sends it to POST /api/disease/scan and stores it in MongoDB. Until an external Python model (DISEASE_AI_SERVICE_URL) is configured, the backend honestly returns modelConfigured=false.'
            : 'Frontend Simulation Only: Sign in and upload a real JPG/PNG/WEBP image to store scans via the backend API.'}
        </DemoNote>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="card card-pad lg:col-span-6">
          <h2 className="font-display text-lg font-bold">Upload or select leaf sample</h2>
          <div className="mt-3">
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="scan-crop">Crop Name</label>
            <input id="scan-crop" value={cropName} onChange={(e) => setCropName(e.target.value)} className="input-field py-2 text-xs" />
          </div>

          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const file = e.dataTransfer.files?.[0]
              if (file) handleFile(file)
            }}
            className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest/25 bg-ivory p-6 text-center transition hover:border-forest/50 hover:bg-sage-light/60"
          >
            <Upload size={24} className="text-forest" />
            <span className="mt-2 text-sm font-semibold text-ink">Drag & drop leaf image, or click to browse</span>
            <span className="mt-1 text-xs text-ink/55">Supports JPG, PNG, WEBP (max 5 MB)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFile(file) }} />
          </label>

          <div className="mt-4 flex flex-wrap gap-2">
            {samplePresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedFile(null)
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

          <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10 bg-ivory">
            <img src={previewUrl} alt={fileName} className="h-60 w-full object-cover" />
            <div className="flex items-center justify-between border-t border-ink/10 bg-white px-4 py-2.5 text-xs">
              <span className="truncate font-medium text-ink/75">{fileName}</span>
              <button type="button" onClick={runAnalysis} disabled={analyzing} className="btn-primary py-1.5 text-xs disabled:opacity-60">
                {analyzing ? <><Loader2 size={14} className="animate-spin" /> Analyzing…</> : <><ScanSearch size={14} /> {isBackendSession && selectedFile ? 'Upload & Scan (API)' : 'Analyze Sample (Demo)'}</>}
              </button>
            </div>
          </div>

          {analyzing && (
            <div className="mt-4">
              <Meter value={progress} status="info" label="Upload & scan progress" />
            </div>
          )}
        </section>

        <section className="card card-pad lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Diagnosis Result</h2>
            <StatusBadge status={displayedResult.status}>
              {displayedResult.confidence > 0 ? `Demo · ${displayedResult.severity}` : 'External Model Not Connected'}
            </StatusBadge>
          </div>

          <div className="mt-4 rounded-2xl bg-ivory p-4">
            <p className="text-xs font-medium text-ink/55">{displayedResult.cropName}</p>
            <p className="mt-1 font-display text-xl font-bold text-ink">{displayedResult.disease}</p>
            {displayedResult.confidence > 0 ? (
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-ink/60">Simulated confidence score</span>
                  <span className="font-bold text-forest">{displayedResult.confidence}%</span>
                </div>
                <Meter value={displayedResult.confidence} status={displayedResult.status} label="Confidence score" />
              </div>
            ) : (
              <p className="mt-2 text-xs text-ink/65">Confidence score: N/A (external Python AI model not configured).</p>
            )}
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-bold text-ink">Notes & Visible Symptoms</h3>
            <ul className="mt-2 space-y-2">
              {displayedResult.symptoms.map((sym) => (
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
              {displayedResult.recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-sm text-ink/75">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-forest" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="card card-pad mt-5">
        <h2 className="font-display text-lg font-bold">{isBackendSession ? 'MongoDB Scan History' : 'Demo Scan History'}</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-xs text-ink/60">No uploaded scans stored yet. Upload a JPG/PNG/WEBP leaf photo above.</p>
        ) : (
          <div className="mt-3 divide-y divide-ink/10">
            {history.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">{item.disease}</p>
                  <p className="text-xs text-ink/55">{item.cropName} · {item.imageName} · {item.timestamp}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setActiveResult(item)} className="btn py-1 text-xs">Inspect</button>
                  {isBackendSession && (
                    <button type="button" onClick={() => handleDeleteScan(item.id)} className="btn py-1 text-xs text-clay" aria-label="Delete scan">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
