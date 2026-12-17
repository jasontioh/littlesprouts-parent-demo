import { AnimatePresence, motion } from 'motion/react'
import { Bell, ChevronLeft, Moon, Sun } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CHILD_CLASS_ID, CHILD_ID, PARENT_EMAIL } from '../../lib/persona'
import { useAppStore } from '../../store/AppStore'
import { useRead } from '../../store/ReadContext'
import { useTheme } from '../../store/ThemeContext'
import { SproutMark } from '../decor/Logo'
import { Avatar } from '../ui/primitives'
import { BOTTOM_NAV_PATHS, NAV_ITEMS } from './nav'

export function Topbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const { announcements, guardians } = useAppStore()
  const { readIds } = useRead()

  const parent = guardians.find((g) => g.email === PARENT_EMAIL)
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
  const showBack = !BOTTOM_NAV_PATHS.includes(pathname)

  return (
    <header className="flex shrink-0 items-center gap-2.5 border-b border-line/70 bg-canvas/90 px-4 py-2.5 backdrop-blur-xl md:pt-1">
      {showBack ? (
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-sm transition active:scale-95"
        >
          <ChevronLeft className="size-4.5" strokeWidth={2.4} />
        </button>
      ) : (
        <SproutMark className="size-9 shrink-0" />
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
          {showBack ? 'Family App' : "Mia's world"}
        </p>
        <p className="truncate font-display text-[1.2rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
          {current.label}
        </p>
      </div>

      <button
        type="button"
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        onClick={toggleTheme}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-sm transition active:scale-95"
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
      </button>

      <Link
        to="/notices"
        aria-label="Open notices"
        className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-sm transition active:scale-95"
      >
        <Bell className="size-4.5" />
        {hasUnread && (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-accent ring-2 ring-surface" />
        )}
      </Link>

      <Link
        to="/profile"
        aria-label="Open family profile"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface shadow-sm transition active:scale-95"
      >
        <Avatar name={parentFull} tone="rose" size="sm" className="size-7 text-[10px]" />
      </Link>
    </header>
  )
}
