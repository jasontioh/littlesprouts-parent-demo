import { motion } from 'motion/react'
import { CalendarX, ChevronLeft, ChevronRight, Flame, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  addDays,
  addMonths,
  format,
  getDate,
  getDay,
  isSameMonth,
  startOfMonth,
  endOfMonth,
} from 'date-fns'
import { Button } from '../components/ui/Button'
import { SelectInput, TextArea, TextInput } from '../components/ui/Field'
import { Modal } from '../components/ui/Overlays'
import { Badge, Panel } from '../components/ui/primitives'
import { SunDoodle } from '../components/decor/Doodles'
import { fadeUp, staggerContainer } from '../lib/motion'
import { cn, parseDateKey, toDateKey } from '../lib/utils'
import { CHILD_CLASS_ID, CHILD_ID } from '../lib/persona'
import { useAppStore } from '../store/AppStore'
import { useToast } from '../store/ToastContext'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ABSENCE_REASONS = ['Sick', 'Medical appointment', 'Family time', 'Other']

export function AttendancePage() {
  const { attendance, absenceNotes, submitAbsenceNote, cancelAbsenceNote, students } =
    useAppStore()
  const { toast } = useToast()
  const child = students.find((s) => s.id === CHILD_ID)!
  const todayKey = toDateKey(new Date())
  const [monthOffset, setMonthOffset] = useState(0)
  const monthDate = addMonths(startOfMonth(new Date()), monthOffset)

  const [absenceOpen, setAbsenceOpen] = useState(false)
  const [form, setForm] = useState({
    date: toDateKey(addDays(new Date(), 1)),
    reason: 'Sick',
    note: '',
  })
  const [error, setError] = useState('')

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

  const notesByDate = useMemo(() => {
    const map = new Map<string, string>()
    absenceNotes.forEach((n) => map.set(n.date, n.reason))
    return map
  }, [absenceNotes])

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

  const sortedNotes = [...absenceNotes].sort((a, b) => a.date.localeCompare(b.date))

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

  const openAbsence = () => {
    setForm({
      date: toDateKey(addDays(new Date(), 1)),
      reason: 'Sick',
      note: '',
    })
    setError('')
    setAbsenceOpen(true)
  }

  const handleSubmitAbsence = () => {
    if (!form.date) {
      setError('Pick the date Mia will be away.')
      return
    }
    if (form.date < todayKey) {
      setError('Please pick today or a future date.')
      return
    }
    submitAbsenceNote({ date: form.date, reason: form.reason, note: form.note })
    toast({
      title: 'Absence note sent!',
      description: `${format(parseDateKey(form.date), 'EEE, d MMM')} · ${form.reason} — the office has been notified (demo).`,
    })
    setAbsenceOpen(false)
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
      {/* Compact attendance hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[28px] border border-line bg-[linear-gradient(125deg,var(--color-brand-soft),var(--color-surface)_56%,var(--color-sun-soft))] p-4 shadow-card"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <SunDoodle className="pointer-events-none absolute right-4 top-4 size-9 text-sun/70 animate-spin-slow" />
        <div className="relative flex items-center gap-4">
          <div className="relative size-[96px] shrink-0">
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
              <span className="font-display text-[1.4rem] font-semibold leading-none text-ink">
                {rate}%
              </span>
              <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wide text-ink-3">
                attendance
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
              {child.fullName}&apos;s attendance
            </p>
            <h1 className="mt-0.5 font-display text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
              {presentDays} of {totalDays} school days
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-ink-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand" /> {presentDays} present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-danger" /> {absentDays} absent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flame className="size-3.5 text-accent" /> {streak}-day streak
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Notify school action */}
      <motion.div variants={fadeUp}>
        <Button className="w-full" onClick={openAbsence}>
          <CalendarX className="size-4" />
          Notify school of an absence
        </Button>
      </motion.div>

      {/* Calendar */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
                {format(monthDate, 'MMMM yyyy')}
              </h2>
              <p className="text-[11px] font-semibold text-ink-3">
                {isSameMonth(monthDate, new Date()) ? 'This month' : 'Tap arrows to browse months'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="icon"
                className="size-9"
                aria-label="Previous month"
                onClick={() => setMonthOffset((o) => o - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="size-9"
                aria-label="Next month"
                disabled={monthOffset >= 0}
                onClick={() => setMonthOffset((o) => Math.min(0, o + 1))}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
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
              const note = notesByDate.get(key)
              const isTodayCell = key === todayKey
              const isFuture = key > todayKey
              return (
                <div
                  key={key}
                  className={cn(
                    'relative flex aspect-square flex-col items-center justify-center rounded-xl border text-[12.5px] font-extrabold transition-colors',
                    note && 'border-accent/40 bg-accent-soft text-ink',
                    !note &&
                      status === 'present' &&
                      'border-brand/25 bg-brand-soft text-brand-ink',
                    !note &&
                      status === 'absent' &&
                      'border-danger/25 bg-danger-soft text-danger',
                    !note && !status && 'border-transparent text-ink-3',
                    isFuture && !note && 'opacity-45',
                    isTodayCell && 'ring-2 ring-brand ring-offset-2 ring-offset-surface',
                  )}
                >
                  <span>{getDate(date)}</span>
                  {(note || status) && (
                    <span
                      className={cn(
                        'mt-0.5 size-1.5 rounded-full',
                        note
                          ? 'bg-accent'
                          : status === 'present'
                            ? 'bg-brand'
                            : 'bg-danger',
                      )}
                    />
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3.5 text-[11px] font-bold text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-brand" /> Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-danger" /> Absent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-accent" /> Reported away
            </span>
          </div>
        </Panel>
      </motion.div>

      {/* Absence notes */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
              Absence notes
            </h2>
            <Badge tone={sortedNotes.length > 0 ? 'coral' : 'neutral'}>
              {sortedNotes.length} {sortedNotes.length === 1 ? 'note' : 'notes'}
            </Badge>
          </div>
          {sortedNotes.length === 0 ? (
            <p className="text-[13px] text-ink-2">
              No planned absences reported. If Mia needs a day off, tap the button above and
              we&apos;ll let the office know.
            </p>
          ) : (
            <div className="space-y-2">
              {sortedNotes.map((n) => {
                const d = parseDateKey(n.date)
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 rounded-2xl bg-surface-2/60 p-3"
                  >
                    <span className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-accent-soft text-[10px] font-extrabold uppercase leading-none text-ink">
                      <span className="text-sm font-extrabold normal-case leading-none">
                        {format(d, 'd')}
                      </span>
                      <span>{format(d, 'MMM')}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-ink">
                        {format(d, 'EEEE')} · {n.reason}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-ink-3">
                        {n.note ?? 'Note sent to the office'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        cancelAbsenceNote(n.id)
                        toast({
                          title: 'Absence note withdrawn',
                          description: 'The office will see it as removed (demo).',
                          tone: 'info',
                        })
                      }}
                      className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-extrabold text-ink-3 transition hover:bg-surface hover:text-danger"
                    >
                      Withdraw
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </Panel>
      </motion.div>

      {/* Days missed */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
              Days missed
            </h2>
            <Badge tone={absentDays > 0 ? 'coral' : 'brand'}>
              {absentDays} {absentDays === 1 ? 'day' : 'days'}
            </Badge>
          </div>
          {absences.length === 0 ? (
            <p className="text-[13px] text-ink-2">No absences in this period — hooray! 🎉</p>
          ) : (
            <div className="space-y-2">
              {absences.slice(0, 4).map((r) => {
                const d = parseDateKey(r.date)
                return (
                  <div key={r.id} className="flex items-center gap-3 rounded-2xl bg-surface-2/60 p-3">
                    <span className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-danger-soft text-[10px] font-extrabold uppercase leading-none text-danger">
                      <span className="text-sm font-extrabold normal-case leading-none">
                        {format(d, 'd')}
                      </span>
                      <span>{format(d, 'MMM')}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-ink">{format(d, 'EEEE')}</p>
                      <p className="text-[11px] font-semibold text-ink-3">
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

      {/* Absence note bottom sheet */}
      <Modal
        open={absenceOpen}
        onClose={() => setAbsenceOpen(false)}
        eyebrow={<Badge tone="coral">Notify the office</Badge>}
        title="Let the school know"
        description="Mia will be marked as away with a friendly note for her teachers."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAbsenceOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitAbsence}>
              <Send className="size-4" />
              Send absence note
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextInput
            label="Date Mia will be away"
            type="date"
            min={todayKey}
            value={form.date}
            onChange={(e) => {
              setForm({ ...form, date: e.target.value })
              if (error) setError('')
            }}
            error={error || undefined}
          />
          <SelectInput
            label="Reason"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          >
            {ABSENCE_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </SelectInput>
          <TextArea
            label="Note for the teacher (optional)"
            placeholder="e.g. Mia has a mild cold — we'll rest at home and be back soon!"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
        </div>
      </Modal>
    </motion.div>
  )
}
