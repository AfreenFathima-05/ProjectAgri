import { Link, useLocation } from 'react-router-dom'
import { Bell, ChevronRight, Menu, User } from 'lucide-react'
import { navItems } from './navItems'

export default function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { pathname } = useLocation()
  const current = navItems.find((n) => n.path === pathname) ?? navItems[0]
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-cream/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onOpenMobile} className="rounded-lg p-2 hover:bg-sage lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-ink/50">
            <Link to="/" className="hover:underline">AgriSense-AI</Link>
            {current.path !== '/' && <><ChevronRight size={12} /><span>{current.label}</span></>}
          </nav>
          <p className="truncate font-semibold">{current.label}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-lime/30 px-3 py-1 text-xs font-medium text-forest-dark sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-forest" />Demo environment
        </span>
        <button className="rounded-lg p-2 hover:bg-sage" aria-label="Notifications"><Bell size={18} /></button>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white" aria-label="User profile placeholder"><User size={16} /></span>
      </div>
    </header>
  )
}
