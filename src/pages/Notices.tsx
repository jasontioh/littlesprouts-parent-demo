import { motion } from 'motion/react'
import { Check, CheckCheck, Megaphone } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { ClassChip } from '../components/ui/ClassChip'
import { Avatar, Badge, EmptyState, Panel, SegmentedControl } from '../components/ui/primitives'
import { fadeUp, staggerContainer } from '../lib/motion'
import { cn, timeAgo } from '../lib/utils'
import { CHILD_CLASS_ID, CHILD_ID } from '../lib/persona'
import { useAppStore } from '../store/AppStore'
import { useRead } from '../store/ReadContext'

type NoticeFilter = 'all' | 'class' | 'student'

export function NoticesPage() {
  const { announcements, classes, students } = useAppStore()
  const { readIds, markRead, markAllRead } = useRead()
  const [filter, setFilter] = useState<NoticeFilter>('all')

  const cls = classes.find((c) => c.id === CHILD_CLASS_ID)!
  const child = students.find((s) => s.id === CHILD_ID)!

  const relevant = useMemo(
    () =>
      announcements
        .filter(
          (a) =>
            a.publishedAt &&
            ((a.kind === 'class' && a.classId === CHILD_CLASS_ID) ||
              (a.kind === 'student' && a.studentId === CHILD_ID)),
        )
        .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!)),
    [announcements],
  )

  const classNotices = relevant.filter((a) => a.kind === 'class')
  const childNotices = relevant.filter((a) => a.kind === 'student')
  const visible = relevant.filter((a) => filter === 'all' || a.kind === filter)
  const unread = relevant.filter((a) => !readIds.has(a.id))

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-4">
      {/* Compact toolbar */}
      <motion.div variants={fadeUp}>
        <Panel className="space-y-3 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-extrabold text-ink">
              {unread.length > 0
                ? `${unread.length} new ${unread.length === 1 ? 'notice' : 'notices'}`
                : "You're all caught up"}
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={unread.length === 0}
              onClick={() => markAllRead(relevant.map((a) => a.id))}
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </Button>
          </div>
          <SegmentedControl<NoticeFilter>
            layoutId="parent-notices-filter"
            value={filter}
            onChange={setFilter}
            size="sm"
            options={[
              { value: 'all', label: 'All', count: relevant.length },
              { value: 'class', label: 'Class', count: classNotices.length },
              { value: 'student', label: 'For Mia', count: childNotices.length },
            ]}
          />
        </Panel>
      </motion.div>

      {visible.length === 0 ? (
        <motion.div variants={fadeUp}>
          <EmptyState
            icon={Megaphone}
            title="No notices here yet"
            description="When the teachers share news with your family, it will appear right here."
          />
        </motion.div>
      ) : (
        <motion.div variants={fadeUp} className="space-y-3">
          {visible.map((ann) => {
            const isRead = readIds.has(ann.id)
            return (
              <motion.article
                key={ann.id}
                layout
                whileTap={{ scale: 0.99 }}
                onClick={() => markRead(ann.id)}
                className={cn(
                  'relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border p-4 shadow-card transition-colors',
                  isRead
                    ? 'border-line bg-surface'
                    : 'border-brand/35 bg-[linear-gradient(140deg,var(--color-brand-soft)_0%,var(--color-surface)_58%,var(--color-sun-soft)_100%)]',
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  {ann.kind === 'class' ? (
                    <ClassChip classRoom={cls} />
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface py-1 pl-1 pr-2.5 text-[11px] font-bold text-ink shadow-sm">
                      <Avatar name={child.fullName} tone={child.avatarTone} size="xs" />
                      For {child.fullName}
                    </span>
                  )}
                  {!isRead && (
                    <Badge tone="brand">
                      <span className="size-1.5 rounded-full bg-brand" /> New
                    </Badge>
                  )}
                </div>

                <h3 className="mt-3 font-display text-[1.15rem] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {ann.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{ann.description}</p>

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] font-semibold text-ink-3">
                  <span>Sent {timeAgo(ann.publishedAt!)}</span>
                  {isRead ? (
                    <span className="inline-flex items-center gap-1 font-bold text-ink-3">
                      <Check className="size-3.5" strokeWidth={3} /> Read
                    </span>
                  ) : (
                    <span className="font-bold text-ink-2">Tap to mark as read</span>
                  )}
                </div>
              </motion.article>
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
