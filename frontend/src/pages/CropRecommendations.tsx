import { useMemo, useState } from 'react'
import { Droplets, Sprout, Sun } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import DemoNote from '../components/ui/DemoNote'
import Meter from '../components/ui/Meter'
import StatusBadge from '../components/ui/StatusBadge'

interface CropRule {
  name: string
  idealSoil: string[]
  phRange: [number, number]
  moistureRange: [number, number]
  tempRange: [number, number]
  sunlightMin: number
  waterNeed: string
  sunlightNeed: string
  note: string
}

const cropCatalog: CropRule[] = [
  { name: 'Tomato (Hybrid)', idealSoil: ['Loam', 'Sandy Loam', 'Red Soil'], phRange: [6.0, 6.8], moistureRange: [45, 70], tempRange: [20, 31], sunlightMin: 6, waterNeed: 'Moderate–High (5.2 mm/day)', sunlightNeed: '6–8 hrs direct sun', note: 'Thrives in well-drained loam with steady drip moisture during flowering.' },
  { name: 'Chilli Pepper', idealSoil: ['Sandy Loam', 'Loam', 'Red Soil'], phRange: [6.0, 7.0], moistureRange: [40, 65], tempRange: [22, 34], sunlightMin: 6, waterNeed: 'Moderate (4.2 mm/day)', sunlightNeed: '6+ hrs full sun', note: 'Handles warm afternoons well; avoid waterlogging around roots.' },
  { name: 'Okra (Bhindi)', idealSoil: ['Loam', 'Clay Loam', 'Sandy Loam'], phRange: [6.0, 7.5], moistureRange: [40, 70], tempRange: [24, 36], sunlightMin: 6, waterNeed: 'Moderate (4.0 mm/day)', sunlightNeed: '6–8 hrs full sun', note: 'Heat-tolerant warm-season crop suited to loamy soils.' },
  { name: 'Spinach (Palak)', idealSoil: ['Loam', 'Clay Loam'], phRange: [6.2, 7.2], moistureRange: [55, 80], tempRange: [14, 26], sunlightMin: 4, waterNeed: 'Frequent light pulses', sunlightNeed: '4–6 hrs sun / partial shade', note: 'Prefers cooler temperatures and consistent topsoil moisture.' },
  { name: 'Groundnut', idealSoil: ['Sandy Loam', 'Red Soil'], phRange: [5.8, 6.8], moistureRange: [35, 60], tempRange: [24, 34], sunlightMin: 6, waterNeed: 'Low–Moderate (3.5 mm/day)', sunlightNeed: '6–8 hrs full sun', note: 'Ideal for light sandy-loam or red soils without crusting.' },
]

export default function CropRecommendations() {
  const [soilType, setSoilType] = useState('Loam')
  const [ph, setPh] = useState(6.5)
  const [moisture, setMoisture] = useState(62)
  const [temp, setTemp] = useState(28)
  const [humidity, setHumidity] = useState(70)
  const [sunlight, setSunlight] = useState(7)

  const ranked = useMemo(() => {
    return cropCatalog
      .map((crop) => {
        let score = 40
        if (crop.idealSoil.includes(soilType)) score += 20
        if (ph >= crop.phRange[0] && ph <= crop.phRange[1]) score += 15
        else if (Math.abs(ph - (crop.phRange[0] + crop.phRange[1]) / 2) <= 0.8) score += 7
        if (moisture >= crop.moistureRange[0] && moisture <= crop.moistureRange[1]) score += 12
        if (temp >= crop.tempRange[0] && temp <= crop.tempRange[1]) score += 8
        if (sunlight >= crop.sunlightMin) score += 5
        if (humidity >= 45 && humidity <= 82) score += 0
        const clamped = Math.min(98, Math.max(32, score))
        return { ...crop, score: clamped }
      })
      .sort((a, b) => b.score - a.score)
  }, [soilType, ph, moisture, temp, humidity, sunlight])

  return (
    <>
      <PageHeader title="Crop Recommendations" description="Rule-based suitability scoring using soil type, pH, moisture, temperature, humidity, and sunlight inputs." />
      <div className="mb-5"><DemoNote>Recommendations are computed via transparent frontend agronomic rules using mock ranges.</DemoNote></div>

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
              <input id="rec-ph" type="number" step="0.1" min="4.5" max="8.5" value={ph} onChange={(e) => setPh(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-moist">Moisture (%)</label>
              <input id="rec-moist" type="number" min="10" max="95" value={moisture} onChange={(e) => setMoisture(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-temp">Temperature (°C)</label>
              <input id="rec-temp" type="number" min="5" max="45" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-rh">Humidity (%)</label>
              <input id="rec-rh" type="number" min="15" max="95" value={humidity} onChange={(e) => setHumidity(Number(e.target.value))} className="input-field" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink/70" htmlFor="rec-sun">Sunlight (hours/day): {sunlight} h</label>
            <input id="rec-sun" type="range" min="2" max="12" value={sunlight} onChange={(e) => setSunlight(Number(e.target.value))} className="w-full accent-forest" />
          </div>
        </section>

        <section className="space-y-4 lg:col-span-8">
          {ranked.map((crop, idx) => {
            const badgeStatus = crop.score >= 85 ? 'good' : crop.score >= 65 ? 'info' : 'warning'
            return (
              <article key={crop.name} className="card card-pad">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl bg-sage-light p-2 text-forest"><Sprout size={18} /></span>
                    <div>
                      <h3 className="font-display text-lg font-bold">{idx === 0 ? `Top Match · ${crop.name}` : crop.name}</h3>
                      <p className="text-xs text-ink/55">Ideal pH {crop.phRange[0]}–{crop.phRange[1]} · Moisture {crop.moistureRange[0]}–{crop.moistureRange[1]}%</p>
                    </div>
                  </div>
                  <StatusBadge status={badgeStatus}>{crop.score}% Suitability</StatusBadge>
                </div>
                <div className="mt-3"><Meter value={crop.score} status={badgeStatus} label={`${crop.name} suitability`} /></div>
                <p className="mt-3 text-sm text-ink/75">{crop.note}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink/65">
                  <span className="inline-flex items-center gap-1.5"><Droplets size={13} className="text-forest" /> Water: {crop.waterNeed}</span>
                  <span className="inline-flex items-center gap-1.5"><Sun size={13} className="text-amberish" /> Sunlight: {crop.sunlightNeed}</span>
                </div>
              </article>
            )
          })}
        </section>
      </div>
    </>
  )
}
