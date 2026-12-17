import { motion } from 'motion/react'
import { CalendarDays, NotebookPen, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { format, isToday, startOfDay, subDays } from 'date-fns'
import { DayTimeline } from '../components/DayTimeline'
import { Button } from '../components/ui/Button'
import {
  Badge,
  EmptyState,
  Panel,
} from '../components/ui/primitives'
import { ACTIVITY_META } from '../data/meta'
import type { DailyLog } from '../data/types'
import { fadeUp, staggerContainer } from '../lib/motion'
import { cn, formatLongDate, parseDateKey, toDateKey } from '../lib/utils'
import { CHILD_ID } from '../lib/persona'
import { useAppStore } from '../store/AppStore'

type JournalFilter = 'all' | 'meal' | 'nap' | 'learning' | 'care' | 'health'

const FILTERS: Array<{ value: JournalFilter; label: string }> = [
  { value: 'all', label: 'All moments' },
  { value: 'meal', label: 'Meals' },
  { value: 'nap', label: 'Naps' },
  { value: 'learning', label: 'Learning' },
  { value: 'care', label: 'Care' },
  { value: 'health', label: 'Health' },
]

function matchesFilter(log: DailyLog, filter: JournalFilter) {
  switch (filter) {
    case 'all':
      return true
    case 'meal':
      return log.activity === 'meal'
    case 'nap':
      return log.activity === 'nap'
    case 'learning':
      return log.activity === 'activity'
    case 'care':
      return log.activity === 'diaper' || log.activity === 'bath'
    case 'health':
      return log.activity === 'temperature' || log.activity === 'health'
  }
}

export function JournalPage() {
  const { logs, teachers } = useAppStore()
  const today = startOfDay(new Date())
  const todayKey = toDateKey(today)
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const [filter, setFilter] = useState<JournalFilter>('all')

  const childLogs = useMemo(
    () => logs.filter((l) => l.studentIds.includes(CHILD_ID)),
    [logs],
  )
  const logDays = useMemo(
    () => new Set(childLogs.map((l) => toDateKey(new Date(l.loggedAt)))),
    [childLogs],
  )

  const days = useMemo(
    () => Array.from({ length: 10 }, (_, i) => subDays(today, i)),
    [today],
  )

  const selectedDate = parseDateKey(selectedKey)
  const dayLogs = useMemo(
    () =>
      childLogs
        .filter((l) => toDateKey(new Date(l.loggedAt)) === selectedKey)
        .sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()),
    [childLogs, selectedKey],
  )
  const visibleLogs = dayLogs.filter((l) => matchesFilter(l, filter))

  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.name ?? 'Teacher'
  const filterLabel = FILTERS.find((f) => f.value === filter)?.label ?? ''

  const dayMeals = dayLogs.filter((l) => l.activity === 'meal').length
  const dayLearning = dayLogs.filter((l) => l.activity === 'activity').length
  const dayNap = dayLogs.find((l) => l.activity === 'nap')

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4 sm:space-y-5">
      {/* Date strip + filters */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[13px] font-extrabold text-ink">
              <CalendarDays className="size-4 text-brand" />
              Mia&apos;s journal
            </p>
            <span className="text-xs font-bold text-ink-3">Last 10 days</span>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {days.map((d) => {
              const key = toDateKey(d)
              const active = key === selectedKey
              const hasLogs = logDays.has(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-pressed={active}
                  className={cn(
                    'flex w-[58px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border py-2 transition-all duration-200 active:scale-95',
                    active
                      ? 'border-brand bg-brand text-on-brand shadow-sm'
                      : 'border-line bg-surface-2/50 text-ink-2 hover:border-line-strong hover:bg-surface-2',
                  )}
                >
                  <span
                    className={cn(
                      'text-[10px] font-extrabold uppercase tracking-wide',
                      active ? 'text-on-brand/80' : 'text-ink-3',
                    )}
                  >
                    {isToday(d) ? 'Today' : format(d, 'EEE')}
                  </span>
                  <span className="font-display text-lg font-semibold leading-none">
                    {format(d, 'd')}
                  </span>
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      hasLogs ? (active ? 'bg-on-brand' : 'bg-brand') : 'bg-transparent',
                    )}
                  />
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-line pt-3 no-scrollbar">
            {FILTERS.map((f) => {
              const active = filter === f.value
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition active:scale-95',
                    active
                      ? 'border-brand bg-brand text-on-brand'
                      : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink',
                  )}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </Panel>
      </motion.div>

      {/* Selected day header */}
      <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
            {isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE')}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-ink-3">
            {formatLongDate(selectedDate)}
          </p>
        </div>
        {dayLogs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {dayMeals > 0 && (
              <Badge tone="sun">{dayMeals} meals</Badge>
            )}
            {dayNap && (
              <Badge tone="lav">{ACTIVITY_META.nap.label} shared</Badge>
            )}
            {dayLearning > 0 && (
              <Badge tone="brand">{dayLearning} learning</Badge>
            )}
          </div>
        )}
      </motion.div>

      {/* Timeline / empty state */}
      {visibleLogs.length === 0 ? (
        <motion.div variants={fadeUp}>
          {dayLogs.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title="A cosy day at home"
              description="No kindergarten journal entries for this day — weekends and days off are for family adventures! 🌈"
              action={
                selectedKey !== todayKey ? (
                  <Button variant="secondary" onClick={() => setSelectedKey(todayKey)}>
                    Back to today
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title={`No ${filter === 'all' ? '' : filterLabel.toLowerCase()} moments on this day`}
              description="Try another filter to see all of Mia's moments from this day."
              action={
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  Show all moments
                </Button>
              }
            />
          )}
        </motion.div>
      ) : (
        <motion.div variants={fadeUp}>
          <Panel className="p-5 sm:p-6">
            <DayTimeline logs={visibleLogs} teacherName={teacherName} />
          </Panel>
        </motion.div>
      )}
    </motion.div>
  )
}
