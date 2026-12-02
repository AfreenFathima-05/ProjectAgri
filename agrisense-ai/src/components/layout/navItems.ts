import { FlaskConical, Droplets, LayoutDashboard, Map, Settings, Sprout, Waves, type LucideIcon } from 'lucide-react'

export interface NavItem { path: string; label: string; icon: LucideIcon }

export const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/digital-field', label: 'Digital Field', icon: Map },
  { path: '/crop-intelligence', label: 'Crop Intelligence', icon: Sprout },
  { path: '/irrigation-decisions', label: 'Irrigation Decisions', icon: Droplets },
  { path: '/water-intelligence', label: 'Water Intelligence', icon: Waves },
  { path: '/what-if-simulator', label: 'What-if Simulator', icon: FlaskConical },
  { path: '/settings', label: 'Settings', icon: Settings },
]
