import { Inbox } from 'lucide-react'

export default function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-ink/20 px-6 py-10 text-center">
      <Inbox className="text-ink/30" size={28} />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink/60">{text}</p>
    </div>
  )
}
