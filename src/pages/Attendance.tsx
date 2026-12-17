import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Flame, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  addMonths,
  format,
  getDate,
  getDay,
  isSameMonth,
  startOfMonth,
  endOfMonth,
} from 'date-fns'
import { Button } from '../components/ui/Button'
import { Badge, Panel } from '../components/ui/primitives'
import { SunDoodle } from '../components/decor/Doodles'
import { fadeUp, staggerContainer } from '../lib/motion'
import { cn, formatLongDate, parseDateKey, toDateKey } from '../lib/utils'
import { CHILD_CLASS_ID, CHILD_ID } from '../lib/persona'
import { useAppStore } from '../store/AppStore'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function AttendancePage() {
  const { attendance, students } = useAppStore()
  const child = students.find((s) => s.id === CHILD_ID)!
  const todayKey = toDateKey(new Date())
  const [monthOffset, setMonthOffset] = useState(0)
  const monthDate = addMonths(startOfMonth(new Date()), monthOffset)

  const records = useMemo(
    () =>
      attendance
        .filter((r) => r.classId === CHILD_CLASS_ID && r.statuses[CHILD_ID] !== undefined)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [attendance],
  )

  const statusByDate = useMemo(() => {
    const map = new Map<string, 'present' | 'absent'>()
    records.forEach((r) => {
      const st = r.statuses[CHILD_ID]
      if (st) map.set(r.date, st)
    })
    return map
  }, [records])

  const presentDays = records.filter((r) => r.statuses[CHILD_ID] === 'present').length
  const absentDays = records.filter((r) => r.statuses[CHILD_ID] === 'absent').length
  const totalDays = presentDays + absentDays
  const rate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

  const streak = useMemo(() => {
    let count = 0
    const desc = [...records].sort((a, b) => b.date.localeCompare(a.date))
    for (const r of desc) {
      if (r.date > todayKey) continue
      if (r.statuses[CHILD_ID] === 'present') count += 1
      else break
    }
    return count
  }, [records, todayKey])

  const absences = records
    .filter((r) => r.statuses[CHILD_ID] === 'absent')
    .sort((a, b) => b.date.localeCompare(a.date))

  // Calendar cells (Monday-first)
  const monthStart = startOfMonth(monthDate)
  const daysInMonth = getDate(endOfMonth(monthDate))
  const startPad = (getDay(monthStart) + 6) % 7
  const cells: Array<Date | null> = [
    ...Array.from({ length: startPad }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => new Date(monthDate.getFullYear(), monthDate.getMonth(), i + 1),
    ),
  ]

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      {/* Summary hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(125deg,var(--color-brand-soft),var(--color-surface)_56%,var(--color-sun-soft))] p-5 shadow-card sm:p-7"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <SunDoodle className="pointer-events-none absolute right-6 top-5 hidden size-14 text-sun/60 sm:block" />
        <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
          <div className="relative size-[132px] shrink-0">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-surface-3)" strokeWidth="12" />
              <motion.circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#3B9A72"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 50}
                initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - rate / 100) }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[2rem] font-semibold leading-none tracking-tight text-ink">
                {rate}%
              </span>
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-3">
                attendance
              </span>
            </div>
          </div>
          <div className="min-w-0 text-center sm:text-left">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
              {child.fullName}&apos;s attendance
            </p>
            <h1 className="mt-1 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2rem]">
              {presentDays} of {totalDays} school days
            </h1>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-2">
              What a reliable little sprout! Here&apos;s a look at Mia&apos;s days with us over the
              last few weeks.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-sm">
                <span className="size-2 rounded-full bg-brand" />
                {presentDays} present
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-sm">
                <span className="size-2 rounded-full bg-accent" />
                {absentDays} absent
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-sm">
                <Flame className="size-3.5 text-accent" />
                {streak}-day streak
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Calendar */}
        <motion.div variants={fadeUp} className="lg:col-span-7">
          <Panel className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  {format(monthDate, 'MMMM yyyy')}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-ink-3">
                  {isSameMonth(monthDate, new Date()) ? 'This month' : formatLongDate(monthStart)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Previous month"
                  onClick={() => setMonthOffset((o) => o - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Next month"
                  disabled={monthOffset >= 0}
                  onClick={() => setMonthOffset((o) => Math.min(0, o + 1))}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {WEEKDAYS.map((d) => (
                <div
                  key={d}
                  className="pb-1 text-center text-[10px] font-extrabold uppercase tracking-wide text-ink-3"
                >
                  {d}
                </div>
              ))}
              {cells.map((date, idx) => {
                if (!date) return <div key={`empty-${idx}`} />
                const key = toDateKey(date)
                const status = statusByDate.get(key)
                const isTodayCell = key === todayKey
                const isFuture = key > todayKey
                return (
                  <div
                    key={key}
                    className={cn(
                      'relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-sm font-extrabold transition-colors',
                      status === 'present' && 'border-brand/25 bg-brand-soft text-brand-ink',
                      status === 'absent' && 'border-danger/25 bg-danger-soft text-danger',
                      !status && 'border-transparent text-ink-3',
                      isFuture && 'opacity-45',
                      isTodayCell &&
                        'ring-2 ring-brand ring-offset-2 ring-offset-surface',
                    )}
                  >
                    <span>{getDate(date)}</span>
                    {status && (
                      <span
                        className={cn(
                          'mt-0.5 size-1.5 rounded-full',
                          status === 'present' ? 'bg-brand' : 'bg-danger',
                        )}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs font-bold text-ink-2">
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-brand" /> Present
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-danger" /> Absent
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-line-strong" /> No record
              </span>
            </div>
          </Panel>
        </motion.div>

        {/* Side */}
        <div className="space-y-5 lg:col-span-5">
          <motion.div variants={fadeUp}>
            <Panel className="p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">
                  Days missed
                </h2>
                <Badge tone={absentDays > 0 ? 'coral' : 'brand'}>
                  {absentDays} {absentDays === 1 ? 'day' : 'days'}
                </Badge>
              </div>
              {absences.length === 0 ? (
                <p className="text-sm text-ink-2">
                  No absences in this period — hooray! 🎉
                </p>
              ) : (
                <div className="space-y-2">
                  {absences.slice(0, 5).map((r) => {
                    const d = parseDateKey(r.date)
                    return (
                      <div
                        key={r.id}
                        className="flex items-center gap-3 rounded-2xl bg-surface-2/60 p-3"
                      >
                        <span className="flex size-9 flex-col items-center justify-center rounded-xl bg-danger-soft text-[10px] font-extrabold uppercase leading-none text-danger">
                          <span className="text-sm font-extrabold normal-case leading-none">
                            {format(d, 'd')}
                          </span>
                          <span>{format(d, 'MMM')}</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold text-ink">
                            {format(d, 'EEEE')}
                          </p>
                          <p className="text-xs font-semibold text-ink-3">
                            Absent · take care, Mia!
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Panel>
          </motion.div>

          <motion.div variants={fadeUp}>
            <div className="relative overflow-hidden rounded-3xl border border-line bg-[linear-gradient(130deg,var(--color-sun-soft),var(--color-surface)_65%,var(--color-accent-soft))] p-5 shadow-card">
              <span className="flex size-9 items-center justify-center rounded-xl bg-surface text-ink shadow-soft">
                <Sun className="size-4 text-sun" />
              </span>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                <span className="font-extrabold text-ink">Need a day off?</span> Just let the
                office know before 9:00 am and we&apos;ll mark Mia as away — we&apos;ll miss her
                lots! 💌
              </p>
              <p className="mt-2 text-xs font-semibold text-ink-3">
                Office · hello@littlesprouts.example
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
