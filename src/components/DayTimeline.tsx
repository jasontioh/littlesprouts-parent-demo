import { motion } from 'motion/react'
import { useState } from 'react'
import { ACTIVITY_META } from '../data/meta'
import type { DailyLog } from '../data/types'
import { describeLog, logTitle } from '../lib/logs'
import { cn, formatDayLabel, formatTime } from '../lib/utils'
import { PhotoLightbox, type LightboxPhoto } from './PhotoLightbox'

/**
 * A warm, chronological timeline of a child's day (or a filtered subset).
 * Expects `logs` already sorted oldest → newest.
 */
export function DayTimeline({
  logs,
  teacherName,
  className,
}: {
  logs: DailyLog[]
  teacherName: (id: string) => string
  className?: string
}) {
  const [lightbox, setLightbox] = useState<{ photos: LightboxPhoto[]; index: number }>({
    photos: [],
    index: -1,
  })

  return (
    <div className={cn('relative', className)}>
      {logs.map((log, idx) => {
        const meta = ACTIVITY_META[log.activity]
        const Icon = meta.icon
        const last = idx === logs.length - 1
        const extraNotes: string[] = []
        if (log.activity === 'health' && log.medicine) {
          extraNotes.push(`Medicine: ${log.medicine}`)
        }
        if (
          log.note &&
          log.activity !== 'activity' &&
          log.activity !== 'health'
        ) {
          extraNotes.push(log.note)
        }
        const media = log.media ?? []
        const lightboxPhotos: LightboxPhoto[] = media.map((src) => ({
          src,
          caption: `${logTitle(log)} · ${describeLog(log)}`,
          meta: `${formatDayLabel(new Date(log.loggedAt))} · Shared by ${teacherName(log.teacherId)}`,
        }))

        return (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: Math.min(idx * 0.06, 0.42),
              duration: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex gap-3"
          >
            <div className="w-14 shrink-0 pt-0.5 text-right">
              <span className="whitespace-nowrap text-[11.5px] font-extrabold leading-tight text-ink">
                {formatTime(new Date(log.loggedAt))}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-2xl ring-4 ring-surface',
                  meta.bubble,
                )}
              >
                <Icon className="size-[18px]" strokeWidth={2.2} />
              </span>
              {!last && <span className="mt-1.5 w-0.5 flex-1 rounded-full bg-line" />}
            </div>
            <div className="min-w-0 flex-1 pb-5">
              <div className="rounded-2xl border border-line/80 bg-surface-2/45 p-3.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <p className="text-sm font-extrabold text-ink">{logTitle(log)}</p>
                  <span className="text-ink-3">·</span>
                  <p className="text-sm font-semibold text-ink-2">{describeLog(log)}</p>
                </div>
                {extraNotes.map((note) => (
                  <p key={note} className="mt-1.5 text-xs leading-relaxed text-ink-2">
                    {note}
                  </p>
                ))}

                {media.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setLightbox({ photos: lightboxPhotos, index: 0 })}
                    aria-label="Open photo"
                    className="group relative mt-2.5 block w-full cursor-pointer overflow-hidden rounded-2xl border border-line"
                  >
                    <img
                      src={media[0]}
                      alt={`Photo from ${logTitle(log)}`}
                      className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {media.length > 1 && (
                      <span className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-extrabold text-surface">
                        +{media.length - 1} photo{media.length - 1 > 1 ? 's' : ''}
                      </span>
                    )}
                  </button>
                )}

                <p className="mt-1.5 text-[11px] font-semibold text-ink-3">
                  Shared by {teacherName(log.teacherId)}
                </p>
              </div>
            </div>
          </motion.div>
        )
      })}

      <PhotoLightbox
        photos={lightbox.photos}
        index={lightbox.index}
        onClose={() => setLightbox({ photos: [], index: -1 })}
        onIndexChange={(i) => setLightbox((l) => ({ ...l, index: i }))}
      />
    </div>
  )
}
