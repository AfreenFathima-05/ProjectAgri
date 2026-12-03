interface Props {
  imageSrc: string
  imageAlt: string
  badge: string
  title: string
  subtitle: string
  rightSlot?: React.ReactNode
  heightClass?: string
}

export default function PageVisualBanner({
  imageSrc,
  imageAlt,
  badge,
  title,
  subtitle,
  rightSlot,
  heightClass = 'min-h-[190px] sm:min-h-[220px]',
}: Props) {
  return (
    <section className={`relative mb-5 flex items-end overflow-hidden rounded-2xl border border-ink/10 shadow-soft ${heightClass}`}>
      <img src={imageSrc} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#134E2B]/90 via-[#1B6B3A]/68 to-[#1B6B3A]/20" />
      <div className="relative z-10 flex w-full flex-wrap items-end justify-between gap-4 p-5 sm:p-6 text-white">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-lime backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> {badge}
          </span>
          <h2 className="mt-2.5 font-display text-xl font-bold sm:text-2xl">{title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-white/85 sm:text-sm">{subtitle}</p>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  )
}
