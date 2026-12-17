import { motion } from 'motion/react'
import {
  Bell,
  CalendarDays,
  Car,
  Check,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Phone,
  RefreshCw,
  School,
  Star,
  Sun,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { Avatar, Badge, Panel } from '../components/ui/primitives'
import { SproutMark } from '../components/decor/Logo'
import { fadeUp, springSoft, staggerContainer } from '../lib/motion'
import { cn } from '../lib/utils'
import {
  CHILD_CLASS_ID,
  CHILD_ID,
  CO_PARENT_EMAIL,
  PARENT_EMAIL,
  SCHOOL,
} from '../lib/persona'
import { useAppStore } from '../store/AppStore'
import { useTheme } from '../store/ThemeContext'
import { useToast } from '../store/ToastContext'

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200',
        checked ? 'bg-brand' : 'border border-line bg-surface-3',
      )}
    >
      <motion.span
        layout
        transition={springSoft}
        className={cn(
          'absolute top-1 size-5 rounded-full bg-surface shadow-sm',
          checked ? 'right-1' : 'left-1',
        )}
      />
    </button>
  )
}

export function ProfilePage() {
  const { students, classes, teachers, guardians } = useAppStore()
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()

  const child = students.find((s) => s.id === CHILD_ID)!
  const cls = classes.find((c) => c.id === CHILD_CLASS_ID)!
  const teacher = teachers.find((t) => t.id === cls.teacherId)!
  const parent = guardians.find((g) => g.email === PARENT_EMAIL)
  const coParent = guardians.find((g) => g.email === CO_PARENT_EMAIL)
  const family = [parent, coParent].filter(Boolean)

  const [prefs, setPrefs] = useState({
    journal: true,
    teacherNotes: true,
    attendance: true,
  })

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="mx-auto max-w-3xl space-y-5">
      {/* Child hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(120deg,var(--color-sun-soft),var(--color-surface)_55%,var(--color-accent-soft))] p-5 shadow-card sm:p-7"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar
            name={child.fullName}
            tone={child.avatarTone}
            size="2xl"
            className="shadow-soft ring-4 ring-surface"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
              Our little sprout
            </p>
            <h1 className="mt-0.5 font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
              {child.fullName}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <ClassChip classRoom={cls} />
              <Badge tone="neutral">{child.age} years old</Badge>
              <Badge tone="neutral">{child.studentId}</Badge>
              {child.allergies ? (
                <Badge tone="berry">{child.allergies}</Badge>
              ) : (
                <Badge tone="brand">No known allergies</Badge>
              )}
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink-3">
              <CalendarDays className="size-3.5" /> Joined Little Sprouts on {child.joinedOn}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Family / guardians */}
      <motion.div variants={fadeUp}>
        <Panel className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-berry/20 text-ink">
              <Users className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                Mia&apos;s family
              </h2>
              <p className="text-sm text-ink-2">The grown-ups who can pick up and sign in.</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {family.map((g) => (
              <div key={g!.id} className="rounded-2xl border border-line bg-surface-2/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={g!.fullName}
                      tone={g!.relationship === 'Mother' ? 'rose' : 'sky'}
                      size="md"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                        {g!.fullName}
                        {g!.primaryContact && <Star className="size-3.5 fill-sun text-sun" />}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-ink-3">
                        {g!.relationship}
                        {g!.primaryContact ? ' · Primary contact' : ''}
                      </p>
                    </div>
                  </div>
                  <Badge tone={g!.appAccess === 'connected' ? 'brand' : 'neutral'}>
                    {g!.appAccess === 'connected' ? 'App connected' : 'Invite pending'}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-col gap-1.5 text-xs font-semibold text-ink-2 sm:flex-row sm:flex-wrap sm:gap-x-5">
                  <span className="inline-flex items-center gap-1.5 break-all">
                    <Mail className="size-3.5 shrink-0 text-ink-3" /> {g!.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 shrink-0 text-ink-3" /> {g!.phone}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </motion.div>

      {/* Child details */}
      <motion.div variants={fadeUp}>
        <Panel className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-sun/25 text-ink">
              <Heart className="size-4" />
            </span>
            <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
              Mia&apos;s details
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
                <MapPin className="size-3.5 text-accent" /> Home address
              </p>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
                {child.address}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
                <Car className="size-3.5 text-sky" /> Approved pick-up plates
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {child.approvedPlates.map((p) => (
                  <span
                    key={p}
                    className="rounded-lg border border-line bg-surface px-2 py-0.5 font-mono text-xs font-bold text-ink-2"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="text-xs font-bold text-ink-3">Class teacher</p>
              <div className="mt-2 flex items-center gap-2.5">
                <Avatar name={teacher.name} tone={teacher.avatarTone} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{teacher.name}</p>
                  <p className="truncate text-xs font-semibold text-ink-3">
                    {teacher.email}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
                <School className="size-3.5 text-brand" /> Our school
              </p>
              <div className="mt-2 flex items-start gap-2.5">
                <SproutMark className="size-8 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{SCHOOL.name}</p>
                  <p className="text-xs font-semibold leading-relaxed text-ink-3">
                    {SCHOOL.hours}
                  </p>
                  <p className="text-xs font-semibold text-ink-3">
                    {SCHOOL.phone} · {SCHOOL.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Panel>
      </motion.div>

      {/* Preferences */}
      <motion.div variants={fadeUp}>
        <Panel className="p-5">
          <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
            Appearance
          </h2>
          <p className="mt-0.5 text-sm text-ink-2">Pick whichever feels cosier for story time.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['light', 'dark'] as const).map((mode) => {
              const active = theme === mode
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    if (theme !== mode) toggleTheme()
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.98]',
                    active
                      ? 'border-brand bg-brand-soft/60'
                      : 'border-line bg-surface-2/50 hover:border-line-strong',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-10 items-center justify-center rounded-xl',
                      mode === 'light' ? 'bg-sun-soft text-ink' : 'bg-sidebar text-sun',
                    )}
                  >
                    {mode === 'light' ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
                  </span>
                  <span>
                    <span className="block text-sm font-extrabold text-ink">
                      {mode === 'light' ? 'Morning cream' : 'Forest evening'}
                    </span>
                    <span className="block text-[11.5px] font-semibold text-ink-3">
                      {mode === 'light' ? 'Light theme' : 'Dark theme'}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </Panel>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Panel className="p-5">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-ink">
              <Bell className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                Notifications
              </h2>
              <p className="text-sm text-ink-2">Little updates about Mia&apos;s day, never noisy.</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(
              [
                ['journal', 'Daily journal shared', 'When Ms. Hannah posts a new moment'],
                ['teacherNotes', 'Personal teacher notes', 'Little notes just about Mia'],
                ['attendance', 'Attendance updates', 'A gentle ping when attendance is taken'],
              ] as const
            ).map(([key, label, hint]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2/50 p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-ink">{label}</p>
                  <p className="text-xs font-semibold text-ink-3">{hint}</p>
                </div>
                <Toggle
                  checked={prefs[key]}
                  onChange={(v) => setPrefs({ ...prefs, [key]: v })}
                  label={label}
                />
              </div>
            ))}
          </div>
        </Panel>
      </motion.div>

      {/* Demo controls */}
      <motion.div variants={fadeUp}>
        <Panel className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Demo controls</h2>
            <p className="mt-0.5 text-sm text-ink-2">
              Everything resets fresh when you reload the demo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              <RefreshCw className="size-4" />
              Reset demo
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                toast({
                  title: "You're staying signed in!",
                  description: 'This is a demo — no real session to end.',
                  tone: 'info',
                })
              }
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </Panel>
      </motion.div>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-[11px] font-semibold text-ink-3">
        <Check className="size-3.5" /> Demo family profile · Sample data only
      </p>
    </motion.div>
  )
}
