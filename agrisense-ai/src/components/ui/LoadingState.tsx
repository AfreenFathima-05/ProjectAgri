export default function LoadingState({ label = 'Loading demo data…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 text-sm text-ink/60">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-sage border-t-forest" />{label}
    </div>
  )
}
