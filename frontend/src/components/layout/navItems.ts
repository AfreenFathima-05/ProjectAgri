import {
  Activity,
  Bell,
  CloudSun,
  Cpu,
  Droplets,
  FileBarChart,
  FlaskConical,
  LayoutDashboard,
  Map,
  MessageSquareHeart,
  ScanSearch,
  Settings,
  Sprout,
  ThermometerSun,
  Waves,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  group: 'OVERVIEW' | 'MONITORING' | 'SMART MANAGEMENT' | 'SYSTEM'
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', group: 'OVERVIEW', icon: LayoutDashboard },
  { path: '/dashboard/digital-field', label: 'Digital Field', group: 'MONITORING', icon: Map },
  { path: '/dashboard/soil-monitoring', label: 'Soil Monitoring', group: 'MONITORING', icon: ThermometerSun },
  { path: '/dashboard/crop-intelligence', label: 'Crop Intelligence', group: 'MONITORING', icon: Sprout },
  { path: '/dashboard/disease-detection', label: 'Disease Detection', group: 'MONITORING', icon: ScanSearch },
  { path: '/dashboard/environment', label: 'Environment Analytics', group: 'MONITORING', icon: CloudSun },
  { path: '/dashboard/irrigation-decisions', label: 'Irrigation Decisions', group: 'SMART MANAGEMENT', icon: Droplets },
  { path: '/dashboard/water-intelligence', label: 'Water Intelligence', group: 'SMART MANAGEMENT', icon: Waves },
  { path: '/dashboard/what-if-simulator', label: 'What-if Simulator', group: 'SMART MANAGEMENT', icon: FlaskConical },
  { path: '/dashboard/crop-recommendations', label: 'Crop Recommendations', group: 'SMART MANAGEMENT', icon: Activity },
  { path: '/dashboard/farmer-advisory', label: 'Farmer Advisory', group: 'SMART MANAGEMENT', icon: MessageSquareHeart },
  { path: '/dashboard/devices', label: 'Device Monitoring', group: 'SYSTEM', icon: Cpu },
  { path: '/dashboard/reports', label: 'Reports & Analytics', group: 'SYSTEM', icon: FileBarChart },
  { path: '/dashboard/notifications', label: 'Notifications', group: 'SYSTEM', icon: Bell },
  { path: '/dashboard/settings', label: 'Settings', group: 'SYSTEM', icon: Settings },
]

export const navGroups: NavItem['group'][] = ['OVERVIEW', 'MONITORING', 'SMART MANAGEMENT', 'SYSTEM']
