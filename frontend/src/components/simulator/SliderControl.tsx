interface Props { label: string; unit: string; value: number; min: number; max: number; onChange: (v: number) => void }

export default function SliderControl({ label, unit, value, min, max, onChange }: Props) {
  const id = label.replace(/\s+/g, '-').toLowerCase()
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-medium">{label}</label>
        <span className="text-ink/60">{value} {unit}</span>
      </div>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-forest" />
    </div>
  )
}
