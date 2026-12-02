import { NavLink } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import logo from '../../assets/agrisense-logo.jpg'
import { navItems } from './navItems'

interface Props { collapsed: boolean; mobileOpen: boolean; onToggleCollapse: () => void; onCloseMobile: () => void }

export default function AppSidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: Props) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={onCloseMobile} aria-hidden />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-ink/10 bg-[#F7F7F7] transition-all duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 w-64 ${collapsed ? 'lg:w-[72px]' : 'lg:w-64'}`}>
        <div className="flex items-center justify-between px-4 pt-4">
          {/* Original logo, shown at its natural aspect ratio (no crop/recolor). Hidden when collapsed. */}
          {!collapsed ? <img src={logo} alt="AgriSense-AI" className="h-auto w-44 object-contain" /> : <span className="hidden lg:block" />}
          <button onClick={onCloseMobile} className="rounded-lg p-2 hover:bg-sage-light lg:hidden" aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Main">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={onCloseMobile} title={collapsed ? label : undefined}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition
                ${isActive ? 'bg-forest text-white' : 'text-ink/70 hover:bg-sage'} ${collapsed ? 'lg:justify-center' : ''}`}>
              <Icon size={18} className="shrink-0" />
              <span className={collapsed ? 'lg:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button onClick={onToggleCollapse} className="m-3 hidden items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink/60 hover:bg-sage lg:flex" aria-label="Toggle sidebar">
          {collapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={18} />Collapse</>}
        </button>
      </aside>
    </>
  )
}
