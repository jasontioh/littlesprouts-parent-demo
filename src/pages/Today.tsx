import { motion } from 'motion/react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  Heart,
  MoonStar,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'
import { isToday } from 'date-fns'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DayTimeline } from '../components/DayTimeline'
import { PhotoLightbox, type LightboxPhoto } from '../components/PhotoLightbox'
import { ClassChip } from '../components/ui/ClassChip'
import { HeartDoodle, SparkleDoodle, SunDoodle } from '../components/decor/Doodles'
import {
  Avatar,
  Badge,
  EmptyState,
  Panel,
} from '../components/ui/primitives'
import { fadeUp, staggerContainer } from '../lib/motion'
import {
  firstName,
  formatDayLabel,
  formatLessonTime,
  formatLongDate,
  greetingFor,
  parseDateKey,
  relativeDayLabel,
  timeAgo,
  toDateKey,
} from '../lib/utils'
import { useAppStore } from '../store/AppStore'
import { CHILD_CLASS_ID, CHILD_ID, PARENT_EMAIL } from '../lib/persona'
import { NotebookPen } from 'lucide-react'

export function TodayPage() {
  const { students, classes, teachers, guardians, logs, attendance, lessonPlans, announcements } =
    useAppStore()
  const navigate = useNavigate()
  const now = new Date()
  const todayKey = toDateKey(now)

  const child = students.find((s) => s.id === CHILD_ID)!
  const cls = classes.find((c) => c.id === CHILD_CLASS_ID)!
  const teacher = teachers.find((t) => t.id === cls.teacherId)!
  const parent = guardians.find((g) => g.email === PARENT_EMAIL)
  const parentFirst = firstName(parent?.fullName ?? 'Lina Chen')

  const todayRecord = attendance.find((r) => r.date === todayKey && r.classId === CHILD_CLASS_ID)
  const presentToday = todayRecord?.statuses[CHILD_ID] !== 'absent'

  const childLogs = useMemo(
    () => logs.filter((l) => l.studentIds.includes(CHILD_ID)),
    [logs],
  )
  const todayLogs = childLogs
    .filter((l) => isToday(new Date(l.loggedAt)))
    .sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime())

  const mealsCount = todayLogs.filter((l) => l.activity === 'meal').length
  const learningCount = todayLogs.filter((l) => l.activity === 'activity').length
  const napLog = todayLogs.find((l) => l.activity === 'nap')
  const napLabel = (() => {
    if (!napLog?.sleepStart || !napLog?.sleepEnd) return '—'
    const mins = Math.round(
      (new Date(napLog.sleepEnd).getTime() - new Date(napLog.sleepStart).getTime()) / 60000,
    )
    if (mins <= 0) return '—'
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  })()

  const classPlans = lessonPlans
    .filter((p) => p.classIds.includes(CHILD_CLASS_ID))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const nextPlan =
    classPlans.find((p) => p.date === todayKey) ?? classPlans.find((p) => p.date > todayKey)

  const relevantPublished = announcements
    .filter(
      (a) =>
        a.publishedAt &&
        ((a.kind === 'class' && a.classId === CHILD_CLASS_ID) ||
          (a.kind === 'student' && a.studentId === CHILD_ID)),
    )
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))
  const teacherNote =
    relevantPublished.find((a) => a.kind === 'student') ?? relevantPublished[0]

  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.name ?? 'Teacher'

  // Real photo attachments from recent logs become the gallery.
  const gallery = useMemo<LightboxPhoto[]>(
    () =>
      childLogs
        .filter((l) => l.media && l.media.length > 0)
        .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
        .flatMap((l) =>
          (l.media ?? []).map((src) => ({
            src,
            caption: l.activity === 'activity' && l.note ? l.note.split(' — ')[0] : 'A lovely moment',
            meta: `${formatDayLabel(new Date(l.loggedAt))} · Shared by ${teacherName(l.teacherId)}`,
          })),
        ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [childLogs, teachers],
  )
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
      {/* Compact greeting + child card */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[28px] border border-line bg-[linear-gradient(115deg,var(--color-sun-soft)_0%,var(--color-surface)_48%,var(--color-accent-soft)_100%)] p-4 shadow-card"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <SunDoodle className="pointer-events-none absolute right-4 top-4 size-9 text-sun/80 animate-spin-slow" />
        <SparkleDoodle className="pointer-events-none absolute bottom-4 right-6 size-3.5 rotate-12 text-accent/70 animate-breathe" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-3 py-1.5 text-[11.5px] font-bold text-ink-2 shadow-sm backdrop-blur">
            <CalendarDays className="size-3.5 text-brand" />
            {formatLongDate(now)}
          </span>
          <h1 className="mt-2.5 max-w-[15rem] font-display text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.025em] text-ink">
            {greetingFor(now)}, {parentFirst}! <span aria-hidden="true">💛</span>
          </h1>
          <p className="mt-1.5 max-w-[17rem] text-[13px] leading-relaxed text-ink-2">
            {todayLogs.length} little moments from Mia&apos;s day shared so far.
          </p>

          <div className="mt-3.5 flex items-center gap-3 rounded-2xl border border-line bg-surface/90 p-3 shadow-soft backdrop-blur">
            <Avatar
              name={child.fullName}
              tone={child.avatarTone}
              size="lg"
              className="ring-2 ring-surface"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[1.15rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
                {child.fullName}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <ClassChip classRoom={cls} />
                <Badge tone={presentToday ? 'brand' : 'danger'}>
                  {presentToday ? 'Present today' : 'Absent today'}
                </Badge>
              </div>
              <p className="mt-1 truncate text-[11px] font-semibold text-ink-3">
                {teacher.name} · {cls.room.split(' · ')[0]}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Compact day summary strip */}
      <motion.div variants={fadeUp}>
        <Panel className="grid grid-cols-3 divide-x divide-line p-3">
          <div className="flex flex-col items-center px-1 text-center">
            <span className="flex size-8 items-center justify-center rounded-xl bg-sun/25 text-ink">
              <UtensilsCrossed className="size-4" strokeWidth={2.2} />
            </span>
            <p className="mt-1.5 font-display text-[1.35rem] font-semibold leading-none text-ink">
              {mealsCount}
            </p>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-3">
              Meals
            </p>
          </div>
          <div className="flex flex-col items-center px-1 text-center">
            <span className="flex size-8 items-center justify-center rounded-xl bg-lav/25 text-ink">
              <MoonStar className="size-4" strokeWidth={2.2} />
            </span>
            <p className="mt-1.5 font-display text-[1.35rem] font-semibold leading-none text-ink">
              {napLabel}
            </p>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-3">
              Cosy nap
            </p>
          </div>
          <div className="flex flex-col items-center px-1 text-center">
            <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
              <Sparkles className="size-4" strokeWidth={2.2} />
            </span>
            <p className="mt-1.5 font-display text-[1.35rem] font-semibold leading-none text-ink">
              {learningCount}
            </p>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-3">
              Learning
            </p>
          </div>
        </Panel>
      </motion.div>

      {/* Today's story */}
      <motion.div variants={fadeUp}>
        <Panel className="p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
                Mia&apos;s day
              </h2>
              <p className="mt-0.5 text-xs text-ink-2">Breakfast to home time, moment by moment.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/journal')}
              className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-lg px-1.5 py-1 text-xs font-extrabold text-brand-ink transition hover:bg-brand-soft"
            >
              Past days
              <ChevronRight className="size-3.5" />
            </button>
          </div>
          {todayLogs.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title="A quiet day so far"
              description="Ms. Hannah will share moments as the day unfolds."
            />
          ) : (
            <DayTimeline logs={todayLogs} teacherName={teacherName} />
          )}
        </Panel>
      </motion.div>

      {/* From the teacher — compact */}
      {teacherNote && (
        <motion.div variants={fadeUp}>
          <Panel className="relative overflow-hidden p-4">
            <HeartDoodle className="pointer-events-none absolute -right-2 -top-2 size-16 rotate-12 text-accent/10" />
            <div className="flex items-center gap-2.5">
              <Avatar name={teacher.name} tone={teacher.avatarTone} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-extrabold text-ink">{teacher.name}</p>
                <p className="truncate text-[11px] font-semibold text-ink-3">
                  {timeAgo(teacherNote.publishedAt!)}
                </p>
              </div>
              <Badge tone={teacherNote.kind === 'student' ? 'berry' : 'sun'}>
                {teacherNote.kind === 'student' ? 'For Mia' : 'Class note'}
              </Badge>
            </div>
            <p className="mt-2.5 font-display text-[1.05rem] font-semibold leading-snug tracking-[-0.01em] text-ink">
              {teacherNote.title}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              {teacherNote.description}
            </p>
            <button
              type="button"
              onClick={() => navigate('/notices')}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-brand-ink transition hover:gap-2.5"
            >
              <Heart className="size-3.5 fill-accent text-accent" />
              All notices from school
              <ArrowRight className="size-3.5" />
            </button>
          </Panel>
        </motion.div>
      )}

      {/* Coming up — slim row */}
      {nextPlan && (
        <motion.div variants={fadeUp}>
          <Panel className="flex items-center gap-3 p-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-ink">
              <BookOpenCheck className="size-[18px]" strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-3">
                Coming up · {relativeDayLabel(parseDateKey(nextPlan.date))} ·{' '}
                {formatLessonTime(nextPlan.time)}
              </p>
              <p className="mt-0.5 truncate text-[13.5px] font-extrabold text-ink">
                {nextPlan.subject}
              </p>
            </div>
          </Panel>
        </motion.div>
      )}

      {/* Photo moments — compact horizontal gallery with lightbox */}
      {gallery.length > 0 && (
        <motion.div variants={fadeUp}>
          <Panel className="p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
                Photo moments
              </h2>
              <span className="text-[11px] font-bold text-ink-3">
                {gallery.length} {gallery.length === 1 ? 'photo' : 'photos'} · tap to view
              </span>
            </div>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 no-scrollbar">
              {gallery.map((photo, idx) => (
                <motion.button
                  key={`${photo.src.slice(-24)}-${idx}`}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setLightboxIndex(idx)}
                  className="w-[190px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-line bg-surface-2/40 p-2 text-left shadow-card"
                >
                  <img
                    src={photo.src}
                    alt={photo.caption ?? 'Photo moment'}
                    className="h-28 w-full rounded-xl object-cover"
                  />
                  <p className="mt-2 truncate px-1 text-xs font-extrabold text-ink">
                    {photo.caption}
                  </p>
                  <p className="mt-0.5 truncate px-1 pb-1 text-[10.5px] font-semibold text-ink-3">
                    {photo.meta}
                  </p>
                </motion.button>
              ))}
            </div>
          </Panel>
        </motion.div>
      )}

      <PhotoLightbox
        photos={gallery}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onIndexChange={setLightboxIndex}
      />
    </motion.div>
  )
}
