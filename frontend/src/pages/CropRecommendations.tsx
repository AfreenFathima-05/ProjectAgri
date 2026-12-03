import { useEffect, useState } from 'react'
import { Droplets, Sprout, Sun } from 'lucide-react'
import cropBedsImg from '../assets/crop-variety-harvest.jpg'
import { getCropRecommendationsApi, type CropRecBackendResult } from '../services/api'
import { useT } from '../utils/i18n'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'
import PageVisualBanner from '../components/visuals/PageVisualBanner'

export default function CropRecommendations() {
  const t = useT()
  const [soilType, setSoilType] = useState('Loam')
  const [ph, setPh] = useState(6.5)
  const [moisture, setMoisture] = useState(62)
  const [temp, setTemp] = useState(28)
  const [humidity, setHumidity] = useState(70)
  const [sunlight, setSunlight] = useState(7)

  const [result, setResult] = useState<CropRecBackendResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      setLoading(true)
      setError(null)
      getCropRecommendationsApi({
        soilType,
        ph: Number(ph),
        moisture: Number(moisture),
        temperature: Number(temp),
        humidity: Number(humidity),
        sunlightHours: Number(sunlight),
      })
        .then((res) => {
          if (active) setResult(res.data)
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Unable to fetch recommendations')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 150)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [soilType, ph, moisture, temp, humidity, sunlight])

  const ranked = result?.recommendations ?? []

  return (
    <>
      <PageHeader title={t.pages.recommendTitle} description={t.pages.recommendDesc} />

      <PageVisualBanner
        imageSrc={cropBedsImg}
        imageAlt="Thriving tomato, chilli pepper, and okra vegetable beds"
        badge="Connected to POST /api/recommendations"
        title="Match Crops to Soil & Microclimate"
        subtitle="Adjust your field soil type, pH, moisture, and sun hours below to score crop suitability via the backend."
      />

      <div className="mb-5"><DemoNote>Recommendations are computed on the backend via transparent rule-based scoring—not a trained ML yield predictor.</DemoNote></div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="card card-pad space-y-4 lg:col-span-4">
          <h2 className="font-display text-lg font-bold">Field Conditions Input</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-soil">Soil Type</label>
            <select id="rec-soil" value={soilType} onChange={(e) => setSoilType(e.target.value)} className="input-field">
              {['Loam', 'Sandy Loam', 'Clay Loam', 'Red Soil'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-ph">Soil pH</label>
              <input id="rec-ph" type="number" step="0.1" min="0" max="14" value={ph} onChange={(e) => setPh(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-moist">Moisture (%)</label>
              <input id="rec-moist" type="number" min="0" max="100" value={moisture} onChange={(e) => setMoisture(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-temp">Temperature (°C)</label>
              <input id="rec-temp" type="number" min="-10" max="60" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-rh">Humidity (%)</label>
              <input id="rec-rh" type="number" min="0" max="100" value={humidity} onChange={(e) => setHumidity(Number(e.target.value))} className="input-field" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-sun">Sunlight (hours/day): {sunlight} h</label>
            <input id="rec-sun" type="range" min="1" max="14" value={sunlight} onChange={(e) => setSunlight(Number(e.target.value))} className="w-full accent-forest" />
          </div>
        </section>

        <section className="space-y-4 lg:col-span-8">
          {error && <p className="rounded-xl bg-clay/10 p-3 text-xs font-medium text-clay">{error}</p>}
          {loading && ranked.length === 0 && <p className="text-xs text-ink/60">Evaluating crops on backend…</p>}
          {ranked.map((crop, idx) => {
            const badgeStatus = crop.suitabilityScore >= 85 ? 'good' : crop.suitabilityScore >= 65 ? 'info' : 'warning'
            return (
              <article key={crop.cropName} className="card card-pad">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl bg-sage-light p-2 text-forest"><Sprout size={18} /></span>
                    <div>
                      <h3 className="font-display text-lg font-bold">{idx === 0 ? `Top Match · ${crop.cropName}` : crop.cropName}</h3>
                      <p className="text-xs text-ink/55">Ideal pH {crop.idealRanges.ph[0]}–{crop.idealRanges.ph[1]} · Moisture {crop.idealRanges.moisture[0]}–{crop.idealRanges.moisture[1]}%</p>
                    </div>
                  </div>
                  <StatusBadge status={badgeStatus}>{crop.suitabilityScore}% Suitability</StatusBadge>
                </div>
                <div className="mt-3"><Meter value={crop.suitabilityScore} status={badgeStatus} label={`${crop.cropName} suitability`} /></div>
                <p className="mt-3 text-sm text-ink/75">{crop.explanation}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink/65">
                  <span className="inline-flex items-center gap-1.5"><Droplets size={13} className="text-forest" /> Water: {crop.waterRequirement}</span>
                  <span className="inline-flex items-center gap-1.5"><Sun size={13} className="text-amberish" /> Sunlight: {crop.sunlightRequirement}</span>
                </div>
              </article>
            )
          })}
        </section>
      </div>
    </>
  )
}
