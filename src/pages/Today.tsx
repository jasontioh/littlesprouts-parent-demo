import { motion } from 'motion/react'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  Clock,
  NotebookPen,
  UtensilsCrossed,
  MoonStar,
  Sparkles,
  Heart,
} from 'lucide-react'
import { isToday } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { DayTimeline } from '../components/DayTimeline'
import { ClassChip } from '../components/ui/ClassChip'
import {
  CloudDoodle,
  HeartDoodle,
  SparkleDoodle,
  SunDoodle,
} from '../components/decor/Doodles'
import {
  Avatar,
  Badge,
  EmptyState,
  Panel,
} from '../components/ui/primitives'
import { fadeUp, staggerContainer } from '../lib/motion'
import { timeAgo } from '../lib/utils'
import { CHILD_CLASS_ID, CHILD_ID, PARENT_EMAIL } from '../lib/persona'
import {
  cn,
  firstName,
  formatLessonTime,
  formatLongDate,
  greetingFor,
  parseDateKey,
  relativeDayLabel,
  toDateKey,
} from '../lib/utils'
import { useAppStore } from '../store/AppStore'

const PHOTO_MOMENTS = [
  {
    emoji: '🎨',
    title: 'Finger painting studio',
    caption: 'Mixing colours with new friends',
    tile: 'bg-[linear-gradient(140deg,var(--color-accent-soft),var(--color-sun-soft))]',
    rotate: '-rotate-1',
  },
  {
    emoji: '🌱',
    title: 'Garden explorers',
    caption: 'Watering the sunflowers',
    tile: 'bg-[linear-gradient(140deg,var(--color-brand-soft),var(--color-sky-soft))]',
    rotate: 'rotate-1',
  },
  {
    emoji: '📚',
    title: 'Story circle',
    caption: 'The Very Hungry Caterpillar',
    tile: 'bg-[linear-gradient(140deg,var(--color-sun-soft),var(--color-lav-soft))]',
    rotate: '-rotate-1',
  },
]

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

  const childLogs = logs.filter((l) => l.studentIds.includes(CHILD_ID))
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

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      {/* Greeting hero */}
      <motion.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(115deg,var(--color-sun-soft)_0%,var(--color-surface)_48%,var(--color-accent-soft)_100%)] p-5 shadow-card sm:p-8"
      >
        <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
        <SunDoodle className="pointer-events-none absolute right-[38%] top-5 hidden size-14 text-sun/80 animate-spin-slow lg:block" />
        <CloudDoodle className="pointer-events-none absolute left-[54%] top-7 hidden w-16 text-surface/90 animate-float lg:block" />
        <SparkleDoodle className="pointer-events-none absolute bottom-5 left-[46%] hidden size-4 rotate-12 text-accent/70 animate-breathe lg:block" />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-3 py-1.5 text-xs font-bold text-ink-2 shadow-sm backdrop-blur">
              <CalendarDays className="size-3.5 text-brand" />
              {formatLongDate(now)}
            </span>
            <h1 className="mt-3 font-display text-[1.95rem] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[2.5rem]">
              {greetingFor(now)}, {parentFirst}! <span aria-hidden="true">💛</span>
            </h1>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-2 sm:text-[15px]">
              Here&apos;s how {child.fullName.split(' ')[0]}&apos;s day is blooming at Little
              Sprouts — {todayLogs.length} little moments shared so far.
            </p>
          </div>

          <div className="flex w-full items-center gap-4 rounded-3xl border border-line bg-surface/90 p-4 shadow-soft backdrop-blur md:w-auto md:min-w-[270px]">
            <Avatar
              name={child.fullName}
              tone={child.avatarTone}
              size="xl"
              className="ring-4 ring-surface"
            />
            <div className="min-w-0">
              <p className="font-display text-[1.4rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
                {child.fullName}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <ClassChip classRoom={cls} />
                <Badge tone={presentToday ? 'brand' : 'danger'}>
                  {presentToday ? 'Present today' : 'Absent today'}
                </Badge>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-ink-3">
                {teacher.name} · {cls.room}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Day summary tiles */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <motion.div
          variants={fadeUp}
          className="rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-5"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-sun/25 text-ink">
            <UtensilsCrossed className="size-[18px]" strokeWidth={2.2} />
          </span>
          <p className="mt-2.5 font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[2rem]">
            {mealsCount}
          </p>
          <p className="mt-1.5 text-[11.5px] font-bold text-ink-3">Meals shared</p>
        </motion.div>
        <motion.div
          variants={fadeUp}
          className="rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-5"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-lav/25 text-ink">
            <MoonStar className="size-[18px]" strokeWidth={2.2} />
          </span>
          <p className="mt-2.5 font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[2rem]">
            {napLabel}
          </p>
          <p className="mt-1.5 text-[11.5px] font-bold text-ink-3">Cosy nap time</p>
        </motion.div>
        <motion.div
          variants={fadeUp}
          className="rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-5"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
            <Sparkles className="size-[18px]" strokeWidth={2.2} />
          </span>
          <p className="mt-2.5 font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[2rem]">
            {learningCount}
          </p>
          <p className="mt-1.5 text-[11.5px] font-bold text-ink-3">Learning moments</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Timeline */}
        <motion.div variants={fadeUp} className="lg:col-span-7">
          <Panel className="h-full p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                  {child.fullName.split(' ')[0]}&apos;s day
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">
                  A little story of today, from breakfast to home time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/journal')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-extrabold text-brand-ink transition hover:bg-brand-soft"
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

        {/* Side panels */}
        <div className="space-y-5 lg:col-span-5">
          {teacherNote && (
            <motion.div variants={fadeUp}>
              <Panel className="relative overflow-hidden p-5">
                <HeartDoodle className="pointer-events-none absolute -right-3 -top-3 size-20 rotate-12 text-accent/10" />
                <div className="flex items-center gap-3">
                  <Avatar name={teacher.name} tone={teacher.avatarTone} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-ink">{teacher.name}</p>
                    <p className="text-xs font-semibold text-ink-3">
                      {cls.name} teacher · {timeAgo(teacherNote.publishedAt!)}
                    </p>
                  </div>
                  <Badge tone={teacherNote.kind === 'student' ? 'berry' : 'sun'}>
                    {teacherNote.kind === 'student' ? 'For Mia' : 'Class note'}
                  </Badge>
                </div>
                <p className="mt-3.5 font-display text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {teacherNote.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  {teacherNote.description}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/notices')}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-brand-ink transition hover:gap-2.5"
                >
                  <Heart className="size-3.5 fill-accent text-accent" />
                  All notices from school
                  <ArrowRight className="size-3.5" />
                </button>
              </Panel>
            </motion.div>
          )}

          {nextPlan && (
            <motion.div variants={fadeUp}>
              <Panel className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">
                    Coming up in class
                  </h2>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-ink">
                    <BookOpenCheck className="size-4" />
                  </span>
                </div>
                <p className="font-display text-[1.1rem] font-semibold leading-snug text-ink">
                  {nextPlan.subject}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-ink-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {relativeDayLabel(parseDateKey(nextPlan.date))} ·{' '}
                    {formatLessonTime(nextPlan.time)}
                  </span>
                </p>
                {nextPlan.activityOfLesson && (
                  <p className="mt-2.5 rounded-2xl bg-surface-2/70 p-3.5 text-xs leading-relaxed text-ink-2">
                    {nextPlan.activityOfLesson}
                  </p>
                )}
                {nextPlan.materials && (
                  <p className="mt-2.5 text-xs font-semibold text-ink-3">
                    <span className="font-extrabold text-ink-2">Wear / bring:</span>{' '}
                    {nextPlan.materials}
                  </p>
                )}
              </Panel>
            </motion.div>
          )}
        </div>
      </div>

      {/* Photo moments */}
      <motion.div variants={fadeUp}>
        <Panel className="p-5 sm:p-6">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                Photo moments
              </h2>
              <p className="mt-0.5 text-sm text-ink-2">A peek into the classroom this week</p>
            </div>
            <Badge tone="sun">Just for families</Badge>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {PHOTO_MOMENTS.map((moment) => (
              <motion.div
                key={moment.title}
                whileHover={{ y: -4, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={cn(
                  'rounded-[22px] border border-line bg-surface p-3 shadow-card',
                  moment.rotate,
                )}
              >
                <div
                  className={cn(
                    'relative flex h-32 items-center justify-center overflow-hidden rounded-2xl',
                    moment.tile,
                  )}
                >
                  <div className="paper-dots pointer-events-none absolute inset-0 opacity-40" />
                  <span className="relative text-5xl drop-shadow-sm" aria-hidden="true">
                    {moment.emoji}
                  </span>
                  <SparkleDoodle className="absolute right-5 top-4 size-4 text-surface/80" />
                </div>
                <p className="mt-3 px-1 text-sm font-extrabold text-ink">{moment.title}</p>
                <p className="mt-0.5 px-1 pb-1 text-xs font-semibold text-ink-3">
                  {moment.caption}
                </p>
              </motion.div>
            ))}
          </div>
        </Panel>
      </motion.div>
    </motion.div>
  )
}
