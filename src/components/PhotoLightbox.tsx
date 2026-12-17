import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export interface LightboxPhoto {
  src: string
  caption?: string
  meta?: string
}

/** Full-screen photo viewer rendered inside the phone's app layer. */
export function PhotoLightbox({
  photos,
  index,
  onClose,
  onIndexChange,
}: {
  photos: LightboxPhoto[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}) {
  const open = index >= 0 && index < photos.length
  const photo = open ? photos[index] : null

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndexChange((index + 1) % photos.length)
      if (e.key === 'ArrowLeft') onIndexChange((index - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, index, photos.length, onClose, onIndexChange])

  if (typeof document === 'undefined') return null
  const target = document.getElementById('app-layer') ?? document.body

  return createPortal(
    <AnimatePresence>
      {open && photo && (
        <motion.div
          className="pointer-events-auto absolute inset-0 z-[120] flex flex-col bg-ink/85 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-5 text-surface">
            <div className="min-w-0">
              {photo.caption && (
                <p className="font-display text-[1.15rem] font-semibold leading-tight">
                  {photo.caption}
                </p>
              )}
              {photo.meta && (
                <p className="mt-0.5 text-[11px] font-semibold text-surface/75">{photo.meta}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-surface/15 text-surface backdrop-blur transition active:scale-95"
            >
              <X className="size-4.5" />
            </button>
          </div>

          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="flex flex-1 items-center justify-center px-5"
          >
            <img
              src={photo.src}
              alt={photo.caption ?? 'Photo moment'}
              className="max-h-full w-full rounded-[26px] border border-surface/20 bg-surface object-contain shadow-pop"
            />
          </motion.div>

          <div className="flex items-center justify-center gap-4 py-5">
            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => onIndexChange((index - 1 + photos.length) % photos.length)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface/15 text-surface transition active:scale-95"
              >
                <ChevronLeft className="size-4.5" />
              </button>
            )}
            <span className="text-[11.5px] font-extrabold tracking-wide text-surface/80">
              {index + 1} / {photos.length}
            </span>
            {photos.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => onIndexChange((index + 1) % photos.length)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface/15 text-surface transition active:scale-95"
              >
                <ChevronRight className="size-4.5" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    target,
  )
}
