import { AnimatePresence, motion } from 'motion/react'
import { BatteryFull, Signal, Sparkles, Wifi } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { format } from 'date-fns'
import { pageVariants } from '../../lib/motion'
import { CloudDoodle, SparkleDoodle, SquiggleDoodle, SunDoodle } from '../decor/Doodles'
import { SproutMark } from '../decor/Logo'
import { BottomNav } from './BottomNav'
import { Topbar } from './Topbar'

const HIGHLIGHTS = [
  {
    emoji: '💛',
    title: "Mia's day, live",
    text: 'From breakfast to home time, every little moment in one warm timeline.',
  },
  {
    emoji: '📖',
    title: 'Keepsake journal',
    text: 'Browse past days and filter by meals, naps, learning or care.',
  },
  {
    emoji: '🗓️',
    title: 'Attendance at a glance',
    text: 'A gentle calendar of present days, absences and streaks.',
  },
  {
    emoji: '📣',
    title: 'Notes from the teacher',
    text: 'Class and personal notices — tap to mark them read.',
  },
]

export function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [location.pathname])

  const now = new Date()

  return (
    <div className="relative min-h-dvh overflow-hidden bg-canvas md:flex md:items-center md:justify-center md:gap-14 md:p-6 xl:gap-20">
      {/* Showcase backdrop (tablet / desktop) */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="paper-dots absolute inset-0 opacity-50" />
        <div className="absolute -left-24 top-[-12%] size-[430px] rounded-full bg-sun/25 blur-3xl" />
        <div className="absolute bottom-[-16%] right-[-6%] size-[470px] rounded-full bg-brand/20 blur-3xl" />
        <div className="absolute right-[22%] top-[6%] size-56 rounded-full bg-accent/15 blur-3xl" />
        <SunDoodle className="absolute left-[5%] top-[9%] size-16 text-sun/70 animate-spin-slow" />
        <CloudDoodle className="absolute right-[7%] top-[11%] w-24 text-surface/90 animate-float" />
        <SparkleDoodle className="absolute bottom-[12%] left-[9%] size-6 text-accent/60 animate-breathe" />
        <SquiggleDoodle className="absolute bottom-[7%] right-[5%] w-32 text-brand/30" />
      </div>

      {/* Desktop showcase story panel */}
      <aside className="relative z-10 hidden w-[390px] shrink-0 xl:block">
        <div className="flex items-center gap-3">
          <SproutMark className="size-12" />
          <div>
            <p className="font-display text-[1.5rem] font-semibold leading-none tracking-[-0.02em] text-ink">
              Little Sprouts
            </p>
            <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-3">
              Mobile app demo
            </p>
          </div>
        </div>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-extrabold text-ink-2 shadow-sm">
          <span className="flex size-5 items-center justify-center rounded-full bg-accent-soft text-sm" aria-hidden="true">
            👨‍👩‍👧
          </span>
          Family App
        </div>

        <h1 className="mt-4 font-display text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink">
          Mia&apos;s day, right in your pocket.
        </h1>
        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">
          A calm, keepsake-style family app — timeline stories, photo moments and notes from the
          classroom. Open it on your phone, or try it right here inside the phone.
        </p>

        <ul className="mt-6 space-y-2.5">
          {HIGHLIGHTS.map((h) => (
            <li
              key={h.title}
              className="flex items-start gap-3 rounded-2xl border border-line bg-surface/85 p-3 shadow-card backdrop-blur-sm"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-lg" aria-hidden="true">
                {h.emoji}
              </span>
              <div>
                <p className="text-[13.5px] font-extrabold text-ink">{h.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-5 flex items-center gap-2 text-xs font-bold text-ink-3">
          <Sparkles className="size-4 text-sun" /> Interactive demo · sample family data
        </p>
      </aside>

      {/* Phone frame (desktop) / full-screen app (phones) */}
      <div className="relative z-10 mx-auto w-full md:mx-0 md:w-[414px] md:shrink-0">
        <div className="pointer-events-none absolute left-1/2 top-[13px] z-50 hidden h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-[#152A22] md:block" />
        <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-canvas md:h-[min(858px,calc(100dvh-40px))] md:rounded-[52px] md:border-[9px] md:border-[#152A22] md:shadow-[0_44px_90px_-32px_rgba(24,48,38,0.55),0_0_0_1px_rgba(255,255,255,0.08)_inset]">
          {/* Simulated status bar (inside phone frame only) */}
          <div className="hidden shrink-0 items-center justify-between px-7 pb-1 pt-4 text-ink md:flex">
            <span className="tabular text-[12.5px] font-extrabold">{format(now, 'h:mm')}</span>
            <span className="flex items-center gap-1.5">
              <Signal className="size-3.5" strokeWidth={2.6} />
              <Wifi className="size-3.5" strokeWidth={2.6} />
              <BatteryFull className="size-[18px]" strokeWidth={2.2} />
            </span>
          </div>

          <Topbar />

          <main ref={mainRef} className="no-scrollbar relative flex-1 overflow-y-auto px-4 pb-28 pt-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="min-h-full"
              >
                {outlet}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Overlay layer: modals, drawers & toasts stay inside the phone */}
          <div id="app-layer" className="pointer-events-none absolute inset-0 z-[80]" />

          <BottomNav />
        </div>
      </div>
    </div>
  )
}
