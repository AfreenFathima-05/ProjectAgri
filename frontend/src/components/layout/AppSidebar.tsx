import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import logo from '../../assets/agrisense-logo.jpg'
import { useAppContext } from '../../context/AppContext'
import { useT } from '../../utils/i18n'
import { navGroups, navItems } from './navItems'

interface Props {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapse: () => void
  onCloseMobile: () => void
}

export default function AppSidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: Props) {
  const { unreadCount } = useAppContext()
  const t = useT()

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-ink/45 backdrop-blur-[1px] lg:hidden" onClick={onCloseMobile} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-ink/10 bg-white transition-all duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 w-64 ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'}`}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3.5">
          {!collapsed ? (
            <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
              <img src={logo} alt="AgriSense-AI" className="h-9 w-auto rounded-lg object-contain" />
            </Link>
          ) : (
            <Link to="/" className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-xs font-bold text-lime" title="AgriSense-AI">
              AS
            </Link>
          )}
          <button onClick={onCloseMobile} className="rounded-lg p-1.5 hover:bg-sage-light lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main">
          {navGroups.map((group) => (
            <div key={group}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-bold tracking-[0.14em] text-ink/45">{t.navGroups[group]}</p>
              )}
              <div className="space-y-0.5">
                {navItems
                  .filter((item) => item.group === group)
                  .map(({ path, label, icon: Icon }) => {
                    const translatedLabel = t.navItems[path as keyof typeof t.navItems] ?? label
                    return (
                      <NavLink
                        key={path}
                        to={path}
                        end={path === '/dashboard'}
                        onClick={onCloseMobile}
                        title={collapsed ? translatedLabel : undefined}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                            isActive ? 'bg-forest text-white shadow-sm' : 'text-ink/75 hover:bg-sage/25 hover:text-forest'
                          } ${collapsed ? 'lg:justify-center' : ''}`
                        }
                      >
                        <Icon size={17} className="shrink-0" />
                        <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{translatedLabel}</span>
                        {!collapsed && path === '/dashboard/notifications' && unreadCount > 0 && (
                          <span className="ml-auto rounded-full bg-lime px-1.5 py-0.5 text-[10px] font-bold text-ink">
                            {unreadCount}
                          </span>
                        )}
                      </NavLink>
                    )
                  })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-ink/10 p-3 space-y-1">
          <Link
            to="/"
            onClick={onCloseMobile}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-ink/65 transition hover:bg-sage/25 hover:text-forest ${collapsed ? 'lg:justify-center' : ''}`}
            title={t.common.publicLanding}
          >
            <ArrowLeft size={15} className="shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>{t.common.publicLanding}</span>
          </Link>
          <button
            onClick={onToggleCollapse}
            className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-ink/60 hover:bg-sage/25 lg:flex ${collapsed ? 'lg:justify-center' : ''}`}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} />{t.common.collapseSidebar}</>}
          </button>
        </div>
      </aside>
    </>
  )
}
