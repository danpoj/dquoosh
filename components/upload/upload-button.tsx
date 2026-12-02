'use client'

import { IconSparklesFilled } from '@tabler/icons-react'
import {
  MotionConfig,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from 'motion/react'
import { useState, type PointerEvent } from 'react'
import { useI18n } from '@/components/i18n-provider'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const BLOBS = [
  { src: '/blobs/blob-blue.svg', className: '-top-3 -left-3 size-6', rotate: -40, delay: 0 },
  { src: '/blobs/blob-green.svg', className: '-top-4 -right-2 size-5', rotate: 30, delay: 0.05 },
  { src: '/blobs/blob-orange.svg', className: '-right-3 -bottom-3 size-6', rotate: -20, delay: 0.1 },
]

const button: Variants = {
  rest: { y: 0, scale: 1 },
  hover: { y: 0, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 22 } },
}

const blob: Variants = {
  rest: (b: (typeof BLOBS)[number]) => ({
    opacity: 0,
    scale: 0,
    rotate: b.rotate,
    transition: { duration: 0.15 },
  }),
  hover: (b: (typeof BLOBS)[number]) => ({
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 500, damping: 15, delay: b.delay },
  }),
}

function Content() {
  const { t } = useI18n()
  return (
    <>
      <IconSparklesFilled className='size-4.5 shrink-0 fill-yellow-200 stroke-yellow-400' />
      {t.upload.button}
    </>
  )
}

const CONTENT_CLASS = 'flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium tracking-[0.12em]'

export function UploadButton({ onFiles }: { onFiles: (files: File[]) => void }) {
  // 키보드 포커스에서도 호버와 같은 애니메이션을 보여준다.
  const [focused, setFocused] = useState(false)
  const reduceMotion = useReducedMotion()

  // 커서가 들어온(나간) 지점을 중심으로 원이 퍼졌다가(빨려 들어갔다가) 하는 채움 효과.
  // 반전된 색의 텍스트 레이어를 같은 원으로 잘라 겹치므로, 원의 경계가 글자를 가로질러도 자연스럽다.
  const radius = useMotionValue(0)
  const originX = useMotionValue(50)
  const originY = useMotionValue(50)
  const clipPath = useMotionTemplate`circle(${radius}% at ${originX}% ${originY}%)`

  const setOrigin = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    originX.set(((e.clientX - rect.left) / rect.width) * 100)
    originY.set(((e.clientY - rect.top) / rect.height) * 100)
  }

  // 원 반지름의 % 기준은 sqrt((w² + h²) / 2)라서, 모서리에서 시작해도 150%면 버튼 전체를 덮는다.
  const reveal = (open: boolean) =>
    animate(radius, open ? 150 : 0, {
      duration: reduceMotion ? 0 : open ? 0.55 : 0.4,
      ease: EASE_OUT,
    })

  return (
    <MotionConfig reducedMotion='user'>
      <motion.label
        variants={button}
        initial='rest'
        animate={focused ? 'hover' : 'rest'}
        whileHover='hover'
        whileTap={{ scale: 0.97 }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          setOrigin(e)
          reveal(true)
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse' || focused) return
          setOrigin(e)
          reveal(false)
        }}
        className='group relative cursor-pointer border border-foreground/20 bg-background/70 shadow-sm backdrop-blur-sm transition-[border-color,box-shadow] hover:border-foreground hover:shadow-lg has-[input:focus-visible]:border-foreground has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50 dark:border-foreground/25 dark:bg-foreground/5'
      >
        <input
          type='file'
          name='images'
          accept='image/*'
          multiple
          className='sr-only'
          onFocus={(e) => {
            const visible = e.currentTarget.matches(':focus-visible')
            setFocused(visible)
            if (visible) {
              originX.set(50)
              originY.set(50)
              reveal(true)
            }
          }}
          onBlur={() => {
            if (focused) reveal(false)
            setFocused(false)
          }}
          onChange={(e) => {
            onFiles(Array.from(e.currentTarget.files ?? []))
            e.currentTarget.value = ''
          }}
        />

        <span className={`text-foreground ${CONTENT_CLASS}`}>
          <Content />
        </span>

        <motion.span
          aria-hidden='true'
          style={{ clipPath }}
          className={`absolute inset-0 bg-foreground text-background ${CONTENT_CLASS}`}
        >
          <Content />
        </motion.span>

        {BLOBS.map((b) => (
          <motion.img
            key={b.src}
            src={b.src}
            alt=''
            aria-hidden='true'
            custom={b}
            variants={blob}
            className={`pointer-events-none absolute drop-shadow-sm ${b.className}`}
          />
        ))}
      </motion.label>
    </MotionConfig>
  )
}
