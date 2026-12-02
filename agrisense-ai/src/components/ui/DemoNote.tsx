import { FlaskConical } from 'lucide-react'

export default function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="flex items-start gap-2 rounded-lg bg-sage-light px-3 py-2 text-xs text-ink/70"><FlaskConical size={14} className="mt-0.5 shrink-0 text-forest" />{children}</p>
}
