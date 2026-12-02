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
  /** 모든 이미지가 마지막 일괄 적용 결과와 여전히 같은지 */
  allApplied: boolean
  onApply: () => void
}

export function ApplyAllButton({ imageCount, allApplied, onApply }: Props) {
  const { t, plural } = useI18n()
  // 마지막 클릭의 리플. 클릭마다 id가 바뀌어 새 리플이 처음부터 다시 퍼지고, 2초 피드백 타이머도 다시 시작된다.
  const [ripple, setRipple] = useState<Ripple | null>(null)

  useEffect(() => {
    if (!ripple) return
    const timer = setTimeout(() => setRipple(null), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [ripple])

  // 2초가 지나기 전이라도 다른 이미지를 수정하면 바로 원래 문구로 돌아간다.
  const applied = ripple !== null && allApplied
  const appliedLabel = plural(t.editor.applied, imageCount)

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    // 키보드로 누르면(detail === 0) 좌표가 없으니 버튼 가운데에서 퍼진다.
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
