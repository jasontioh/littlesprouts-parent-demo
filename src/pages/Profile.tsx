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
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Star,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { TextArea, TextInput } from '../components/ui/Field'
import { Modal } from '../components/ui/Overlays'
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
  const { students, classes, teachers, guardians, updateStudent } = useAppStore()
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

  // Edit child details
  const [editOpen, setEditOpen] = useState(false)
  const [address, setAddress] = useState(child.address)
  const [plates, setPlates] = useState<string[]>(child.approvedPlates)
  const [newPlate, setNewPlate] = useState('')

  const openEdit = () => {
    setAddress(child.address)
    setPlates(child.approvedPlates)
    setNewPlate('')
    setEditOpen(true)
  }

  const addPlate = () => {
    const plate = newPlate.trim().toUpperCase()
    if (!plate) return
    if (plates.length >= 3) {
      toast({
        title: 'Up to 3 plates allowed',
        description: 'Remove one first to add another.',
        tone: 'info',
      })
      return
    }
    if (plates.includes(plate)) {
      setNewPlate('')
      return
    }
    setPlates((p) => [...p, plate])
    setNewPlate('')
  }

  const saveDetails = () => {
    updateStudent(CHILD_ID, {
      address: address.trim() || child.address,
      approvedPlates: plates,
    })
    setEditOpen(false)
    toast({
      title: 'Details updated!',
      description: 'The office and teachers will see the new details (demo).',
    })
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
      {/* Compact child hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[28px] border border-line bg-[linear-gradient(120deg,var(--color-sun-soft),var(--color-surface)_55%,var(--color-accent-soft))] p-4 shadow-card"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex items-center gap-3.5">
          <Avatar
            name={child.fullName}
            tone={child.avatarTone}
            size="xl"
            className="shadow-soft ring-4 ring-surface"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
              Our little sprout
            </p>
            <h1 className="mt-0.5 font-display text-[1.55rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
              {child.fullName}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <ClassChip classRoom={cls} />
              <Badge tone="neutral">{child.age} years old</Badge>
              {child.allergies ? (
                <Badge tone="berry">{child.allergies}</Badge>
              ) : (
                <Badge tone="brand">No known allergies</Badge>
              )}
            </div>
          </div>
        </div>
        <p className="relative mt-3 flex items-center gap-1.5 border-t border-line/80 pt-3 text-[11px] font-semibold text-ink-3">
          <CalendarDays className="size-3.5" /> Joined Little Sprouts on {child.joinedOn} ·{' '}
          {child.studentId}
        </p>
      </motion.section>

      {/* Family */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-berry/20 text-ink">
              <Users className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-[1.05rem] font-semibold leading-tight text-ink">
                Mia&apos;s family
              </h2>
              <p className="text-[11px] font-semibold text-ink-3">
                Grown-ups who can pick up & sign in
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {family.map((g) => (
              <div key={g!.id} className="rounded-2xl border border-line bg-surface-2/50 p-3">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    name={g!.fullName}
                    tone={g!.relationship === 'Mother' ? 'rose' : 'sky'}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                      {g!.fullName}
                      {g!.primaryContact && <Star className="size-3.5 fill-sun text-sun" />}
                    </p>
                    <p className="text-[11px] font-semibold text-ink-3">
                      {g!.relationship}
                      {g!.primaryContact ? ' · Primary contact' : ''}
                    </p>
                  </div>
                  <Badge tone={g!.appAccess === 'connected' ? 'brand' : 'neutral'}>
                    {g!.appAccess === 'connected' ? 'Connected' : 'Invite pending'}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-col gap-1 text-[11px] font-semibold text-ink-2">
                  <span className="inline-flex items-center gap-1.5 break-all">
                    <Mail className="size-3 shrink-0 text-ink-3" /> {g!.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3 shrink-0 text-ink-3" /> {g!.phone}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </motion.div>

      {/* Child details — one tidy list with edit */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-sun/25 text-ink">
                <Heart className="size-4" />
              </span>
              <h2 className="font-display text-[1.05rem] font-semibold leading-tight text-ink">
                Mia&apos;s details
              </h2>
            </div>
            <Button variant="secondary" size="sm" onClick={openEdit}>
              <Pencil className="size-3.5" />
              Edit
            </Button>
          </div>

          <div className="mt-1 divide-y divide-line/70">
            <div className="flex items-start gap-3 py-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-ink-3">
                  Home address
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-ink">{child.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3">
              <Car className="mt-0.5 size-4 shrink-0 text-sky" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-ink-3">
                  Approved pick-up plates
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {child.approvedPlates.length > 0 ? (
                    child.approvedPlates.map((p) => (
                      <span
                        key={p}
                        className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-bold text-ink-2"
                      >
                        {p}
                      </span>
                    ))
                  ) : (
                    <span className="text-[13px] font-semibold text-ink-3">None added yet</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3">
              <Avatar name={teacher.name} tone={teacher.avatarTone} size="xs" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-ink-3">
                  Class teacher
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-ink">
                  {teacher.name}{' '}
                  <span className="font-medium text-ink-3">· {teacher.email}</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3">
              <SproutMark className="mt-0.5 size-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-ink-3">
                  Our school
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-ink">{SCHOOL.name}</p>
                <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-ink-3">
                  {SCHOOL.hours}
                  <br />
                  {SCHOOL.phone} · {SCHOOL.email}
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </motion.div>

      {/* Preferences — appearance + notifications in one calm card */}
      <motion.div variants={fadeUp}>
        <Panel className="divide-y divide-line p-4">
          <div className="flex items-center justify-between gap-3 pb-3.5">
            <div>
              <h2 className="font-display text-[1.05rem] font-semibold leading-tight text-ink">
                Appearance
              </h2>
              <p className="text-[11px] font-semibold text-ink-3">Cosy for story time</p>
            </div>
            <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface-2 p-1">
              {(['light', 'dark'] as const).map((mode) => {
                const active = theme === mode
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      if (!active) toggleTheme()
                    }}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-bold transition',
                      active ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink',
                    )}
                  >
                    {mode === 'light' ? (
                      <Sun className="size-3.5" />
                    ) : (
                      <Moon className="size-3.5" />
                    )}
                    {mode === 'light' ? 'Light' : 'Dark'}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pt-3.5">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-ink-3" />
              <h2 className="font-display text-[1.05rem] font-semibold leading-tight text-ink">
                Notifications
              </h2>
            </div>
            <div className="mt-1 divide-y divide-line/70">
              {(
                [
                  ['journal', 'Daily journal shared', 'New moments from Ms. Hannah'],
                  ['teacherNotes', 'Personal teacher notes', 'Little notes just about Mia'],
                  ['attendance', 'Attendance updates', 'When attendance is taken'],
                ] as const
              ).map(([key, label, hint]) => (
                <div key={key} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-[13px] font-bold text-ink">{label}</p>
                    <p className="text-[11px] font-semibold text-ink-3">{hint}</p>
                  </div>
                  <Toggle
                    checked={prefs[key]}
                    onChange={(v) => setPrefs({ ...prefs, [key]: v })}
                    label={label}
                  />
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </motion.div>

      {/* Demo controls */}
      <motion.div variants={fadeUp}>
        <Panel className="space-y-3 p-4">
          <div>
            <h2 className="font-display text-[1.05rem] font-semibold leading-tight text-ink">
              Demo controls
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-ink-3">
              Everything resets fresh when you reload the demo.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="size-3.5" />
              Reset demo
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1"
              onClick={() =>
                toast({
                  title: "You're staying signed in!",
                  description: 'This is a demo — no real session to end.',
                  tone: 'info',
                })
              }
            >
              <LogOut className="size-3.5" />
              Sign out
            </Button>
          </div>
        </Panel>
      </motion.div>

      <p className="flex items-center justify-center gap-1.5 pb-1 text-center text-[11px] font-semibold text-ink-3">
        <Check className="size-3.5" /> Demo family profile · Sample data only
      </p>

      {/* Edit details bottom sheet */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        eyebrow={<Badge tone="sun">Child details</Badge>}
        title="Edit Mia's details"
        description="Keep home and pick-up info up to date for the school office."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveDetails}>
              <Check className="size-4" strokeWidth={2.6} />
              Save changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextArea
            label="Home address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 12 Maple Lane, #01-10"
          />
          <div>
            <p className="mb-1.5 text-[13px] font-bold text-ink">
              Approved pick-up plates{' '}
              <span className="font-semibold text-ink-3">({plates.length}/3)</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {plates.length === 0 && (
                <span className="text-xs font-semibold text-ink-3">No plates added yet.</span>
              )}
              {plates.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 py-1 pl-2 pr-1 font-mono text-[11px] font-bold text-ink-2"
                >
                  {p}
                  <button
                    type="button"
                    aria-label={`Remove ${p}`}
                    onClick={() => setPlates((list) => list.filter((x) => x !== p))}
                    className="flex size-4 cursor-pointer items-center justify-center rounded-md bg-surface text-ink-3 transition hover:text-danger"
                  >
                    <X className="size-3" strokeWidth={3} />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex items-end gap-2">
              <TextInput
                label="Add a plate"
                placeholder="e.g. KLM 1234"
                value={newPlate}
                maxLength={12}
                onChange={(e) => setNewPlate(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addPlate()
                  }
                }}
                containerClassName="flex-1"
              />
              <Button variant="secondary" onClick={addPlate} className="mb-[1px]">
                <Plus className="size-4" />
                Add
              </Button>
            </div>
          </div>
          <p className="rounded-2xl bg-surface-2 px-3.5 py-2.5 text-[11px] font-semibold leading-relaxed text-ink-3">
            <span className="font-bold text-ink-2">Note:</span> allergy and medical details are
            managed together with the school office.
          </p>
        </div>
      </Modal>
    </motion.div>
  )
}
