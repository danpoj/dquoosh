'use client'

import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useEffectEvent, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '@/components/i18n-provider'

const noopSubscribe = () => () => {}

type Props = {
  images: string[]
  index: number
  open: boolean
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}

export function ImageLightbox({ images, index, open, onClose, onPrevious, onNext }: Props) {
  const { t, format } = useI18n()
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowLeft') onPrevious()
    else if (e.key === 'ArrowRight') onNext()
  })

  useEffect(() => {
    if (!open) return
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  if (!ready) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key='fullscreen'
          role='dialog'
          aria-modal='true'
          aria-label={`${index + 1} / ${images.length}`}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm overscroll-contain'
        >
          <motion.img
            key={index}
            src={images[index]}
            alt={format(t.carousel.image, { n: index + 1 })}
            draggable={false}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className='max-h-full max-w-full object-contain select-none'
          />

          <button
            type='button'
            aria-label={t.carousel.previous}
            onClick={(e) => {
              e.stopPropagation()
              onPrevious()
            }}
            className='absolute top-1/2 left-4 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/50 text-white transition-colors hover:bg-black/70 md:top-0 md:bottom-0 md:left-0 md:h-auto md:w-32 md:translate-y-0 md:justify-start md:rounded-none md:bg-transparent md:pl-4 md:text-white/70 md:hover:bg-transparent md:hover:text-white'
          >
            <IconChevronLeft className='size-5 md:size-12' stroke={2} />
          </button>

          <button
            type='button'
            aria-label={t.carousel.next}
            onClick={(e) => {
              e.stopPropagation()
              onNext()
            }}
            className='absolute top-1/2 right-4 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/50 text-white transition-colors hover:bg-black/70 md:top-0 md:right-0 md:bottom-0 md:h-auto md:w-32 md:translate-y-0 md:justify-end md:rounded-none md:bg-transparent md:pr-4 md:text-white/70 md:hover:bg-transparent md:hover:text-white'
          >
            <IconChevronRight className='size-5 md:size-12' stroke={2} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
