import {
  BookHeart,
  CalendarCheck2,
  HeartHandshake,
  Megaphone,
  Sun,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  shortLabel?: string
  icon: LucideIcon
  end?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Today', icon: Sun, end: true },
  { to: '/journal', label: 'Journal', icon: BookHeart },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/notices', label: 'Notices', icon: Megaphone },
  { to: '/profile', label: 'Family Profile', shortLabel: 'Profile', icon: HeartHandshake },
]

/** Tab order for the mobile bottom bar (4 primary destinations). */
export const BOTTOM_NAV_PATHS = ['/', '/journal', '/attendance', '/notices']

export const BOTTOM_NAV = BOTTOM_NAV_PATHS.map(
  (path) => NAV_ITEMS.find((n) => n.to === path)!,
)
