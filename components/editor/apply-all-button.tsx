'use client'

import { IconCheck, IconCopy } from '@tabler/icons-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useState, type MouseEvent } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const FEEDBACK_MS = 2000

type Ripple = { id: number; x: number; y: number }

type Props = {
  imageCount: number
  allApplied: boolean
  onApply: () => void
}

export function ApplyAllButton({ imageCount, allApplied, onApply }: Props) {
  const { t, plural } = useI18n()
  const [ripple, setRipple] = useState<Ripple | null>(null)

  useEffect(() => {
    if (!ripple) return
    const timer = setTimeout(() => setRipple(null), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [ripple])

  const applied = ripple !== null && allApplied
  const appliedLabel = plural(t.editor.applied, imageCount)

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const fromPointer = e.detail > 0
    setRipple({
      id: performance.now(),
      x: fromPointer ? e.clientX - rect.left : rect.width / 2,
      y: fromPointer ? e.clientY - rect.top : rect.height / 2,
    })
    onApply()
  }

  return (
    <MotionConfig reducedMotion='user'>
      <motion.button
        type='button'
        disabled={imageCount < 2}
        onClick={handleClick}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'lg' }),
          'relative w-full overflow-hidden active:not-aria-[haspopup]:translate-y-0',
        )}
      >
        <AnimatePresence>
          {ripple && (
            <motion.span
              key={ripple.id}
              aria-hidden='true'
              initial={{ scale: 0, opacity: 0.35 }}
              animate={{ scale: 1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: ripple.x, top: ripple.y }}
              className='pointer-events-none absolute size-[60rem] -translate-1/2 rounded-full bg-foreground'
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode='popLayout' initial={false}>
          <motion.span
            key={applied ? 'applied' : 'idle'}
            initial={{ y: 14, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -14, opacity: 0, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className='relative flex items-center gap-1.5'
          >
            {applied ? (
              <motion.span
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 14, delay: 0.05 }}
                className='flex'
              >
                <IconCheck aria-hidden='true' />
              </motion.span>
            ) : (
              <IconCopy aria-hidden='true' />
            )}
            {applied ? appliedLabel : t.editor.applyAll}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <span role='status' className='sr-only'>
        {applied ? appliedLabel : ''}
      </span>
    </MotionConfig>
  )
}
