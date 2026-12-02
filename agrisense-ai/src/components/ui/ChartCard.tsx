export default function ChartCard({ title, subtitle, children, className = '' }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card card-pad ${className}`}>
      <h2 className="font-semibold">{title}</h2>
      {subtitle && <p className="mb-4 text-xs text-ink/50">{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      <div className="h-64 w-full">{children}</div>
    </section>
  )
}
