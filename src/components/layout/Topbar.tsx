import { AnimatePresence, motion } from 'motion/react'
import { Bell, CalendarDays, Moon, Sun } from 'lucide-react'
import { format } from 'date-fns'
import { Link, useLocation } from 'react-router-dom'
import { CHILD_CLASS_ID, CHILD_ID, PARENT_EMAIL } from '../../lib/persona'
import { useAppStore } from '../../store/AppStore'
import { useRead } from '../../store/ReadContext'
import { useTheme } from '../../store/ThemeContext'
import { SproutMark } from '../decor/Logo'
import { IconButton } from '../ui/Button'
import { Avatar } from '../ui/primitives'
import { NAV_ITEMS } from './nav'

export function Topbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { announcements, guardians } = useAppStore()
  const { readIds } = useRead()

  const parent = guardians.find((g) => g.email === PARENT_EMAIL)
  const parentName = (parent?.fullName ?? 'Lina Chen').replace(' Chen', '')
  const parentFull = parent?.fullName ?? 'Lina Chen'

  const relevantNotices = announcements.filter(
    (a) =>
      a.publishedAt &&
      ((a.kind === 'class' && a.classId === CHILD_CLASS_ID) ||
        (a.kind === 'student' && a.studentId === CHILD_ID)),
  )
  const hasUnread = relevantNotices.some((n) => !readIds.has(n.id))

  const current =
    NAV_ITEMS.find(
      (item) =>
        pathname === item.to || (item.to !== '/' && pathname.startsWith(`${item.to}/`)),
    ) ?? NAV_ITEMS[0]

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-2.5 lg:pointer-events-none">
          <SproutMark className="size-9 lg:hidden" />
          <div className="min-w-0">
            <p className="hidden text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-3 md:block">
              Little Sprouts · {parentFull}&apos;s family
            </p>
            <p className="truncate font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
              {current.label}
            </p>
          </div>
        </Link>

        <div className="hidden h-10 items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 text-[13px] font-bold text-ink-2 shadow-sm sm:flex">
          <CalendarDays className="size-4 text-brand" />
          {format(new Date(), 'EEE, d MMM')}
        </div>

        <IconButton
          label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          variant="secondary"
          onClick={toggleTheme}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -70, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 70, scale: 0.6 }}
              transition={{ duration: 0.2 }}
              className="flex"
            >
              {theme === 'light' ? (
                <Moon className="size-4.5" />
              ) : (
                <Sun className="size-4.5 text-sun" />
              )}
            </motion.span>
          </AnimatePresence>
        </IconButton>

        <Link
          to="/notices"
          aria-label="Open notices"
          className="relative flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-sm transition hover:border-line-strong hover:bg-surface-2"
        >
          <Bell className="size-4.5" />
          {hasUnread && (
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-accent ring-2 ring-surface" />
          )}
        </Link>

        <Link
          to="/profile"
          aria-label="Open family profile"
          className="ml-0.5 flex items-center gap-2.5 rounded-2xl border border-line bg-surface py-1.5 pl-1.5 pr-1.5 shadow-sm transition hover:border-line-strong sm:pr-3"
        >
          <Avatar name={parentFull} tone="rose" size="sm" />
          <div className="hidden leading-tight md:block">
            <p className="text-[13px] font-bold text-ink">{parentName}</p>
            <p className="text-[11px] font-semibold text-ink-3">Mia&apos;s mum</p>
          </div>
        </Link>
      </div>
    </header>
  )
}
