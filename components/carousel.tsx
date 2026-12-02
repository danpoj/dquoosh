'use client'

import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { IconArrowsDiagonal, IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'

const noopSubscribe = () => () => {}

export type Position = 'left' | 'right' | 'top' | 'bottom'

const ROOT_DIRECTION: Record<Position, string> = {
  left: 'flex-row',
  right: 'flex-row-reverse',
  top: 'flex-col',
  bottom: 'flex-col-reverse',
}

export const Carousel = ({
  images,
  className,
  position = null,
  speed = 25,
  initialIndex = 0,
  onIndexChange,
}: {
  images: string[]
  className?: string
  position?: Position | null
  speed?: number
  initialIndex?: number
  onIndexChange?: (index: number) => void
}) => {
  const { t, format } = useI18n()
  const isVertical = position === 'left' || position === 'right'
  const total = images.length

  const [startIndex] = useState(() => Math.min(Math.max(0, initialIndex), Math.max(0, total - 1)))
  const [index, setIndexState] = useState(startIndex)
  const setIndex = (next: number) => {
    setIndexState(next)
    if (next !== index) onIndexChange?.(next)
  }
  const [fullscreen, setFullscreen] = useState(false)
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )

  const pos = useMotionValue(1)
  const scrollRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startLeft: number
  } | null>(null)

  useLayoutEffect(() => {
    const unsubscribe = pos.on('change', (v) => {
      const el = scrollRef.current
      if (el) el.scrollLeft = v * el.clientWidth
    })
    pos.jump(startIndex + 1)
    const el = scrollRef.current
    if (el) el.scrollLeft = (startIndex + 1) * el.clientWidth
    const list = listRef.current
    const thumb = thumbRefs.current[startIndex]
    if (list && thumb) {
      if (list.scrollHeight > list.clientHeight)
        list.scrollTop = thumb.offsetTop + thumb.offsetHeight / 2 - list.clientHeight / 2
      if (list.scrollWidth > list.clientWidth)
        list.scrollLeft = thumb.offsetLeft + thumb.offsetWidth / 2 - list.clientWidth / 2
    }
    return () => {
      unsubscribe()
      pos.stop()
    }
  }, [total, pos, startIndex])

  const clampSlide = (s: number) => Math.min(total + 1, Math.max(0, s))
  const logicalIndex = (s: number) => (((s - 1) % total) + total) % total

  const thumbCenter = (k: number) => {
    const thumb = thumbRefs.current[k]
    if (!thumb) return 0
    return isVertical ? thumb.offsetTop + thumb.offsetHeight / 2 : thumb.offsetLeft + thumb.offsetWidth / 2
  }

  const scrollListTo = (center: number) => {
    const list = listRef.current
    if (!list) return
    if (isVertical) list.scrollTop = center - list.clientHeight / 2
    else list.scrollLeft = center - list.clientWidth / 2
  }

  const syncThumbList = (el: HTMLDivElement) => {
    const f = Math.min(total - 1, Math.max(0, el.scrollLeft / el.clientWidth - 1))
    const a = Math.floor(f)
    const b = Math.min(total - 1, a + 1)
    scrollListTo(thumbCenter(a) + (thumbCenter(b) - thumbCenter(a)) * (f - a))
  }

  const moveTo = (getTarget: (current: number) => number) => {
    const el = scrollRef.current
    if (!el) return

    pos.stop()
    el.style.scrollSnapType = 'none'

    const width = el.clientWidth
    const from = el.scrollLeft / width
    const shifted = from < 0.5 ? from + total : from >= total + 0.5 ? from - total : from
    pos.jump(shifted)

    const target = getTarget(Math.round(shifted))
    setIndex(logicalIndex(target))
    scrollListTo(thumbCenter(logicalIndex(target)))

    animate(pos, target, {
      type: 'spring',
      stiffness: speed * speed,
      damping: 2 * speed,
      mass: 1,
      onComplete: () => {
        el.style.scrollSnapType = ''
        if (target <= 0) pos.jump(target + total)
        else if (target > total) pos.jump(target - total)
      },
    })
  }

  const slideBy = (step: 1 | -1) => moveTo((current) => current + step)
  const goToIndex = (i: number) => moveTo(() => i + 1)
  const snapToNearest = () => moveTo((current) => current)

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') setFullscreen(false)
    else if (e.key === 'ArrowLeft') slideBy(-1)
    else if (e.key === 'ArrowRight') slideBy(1)
  })

  useEffect(() => {
    if (!fullscreen) return
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fullscreen])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el?.clientWidth || pos.isAnimating()) return
    setIndex(logicalIndex(clampSlide(Math.round(el.scrollLeft / el.clientWidth))))
    syncThumbList(el)
  }

  const first = images[0]
  const last = images[total - 1]
  const start = images[startIndex]
  if (!first || !last || !start) return null

  const slides = [last, ...images, first]

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    pos.stop()
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startLeft: el.scrollLeft,
    }
    el.setPointerCapture(e.pointerId)
    el.style.scrollSnapType = 'none'
  }

  const endDrag = (pointerId: number) => {
    const el = scrollRef.current
    if (dragRef.current?.pointerId !== pointerId) return
    dragRef.current = null
    if (el?.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId)
    snapToNearest()
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    const drag = dragRef.current
    if (!el || drag?.pointerId !== e.pointerId) return
    if ((e.buttons & 1) === 0) {
      endDrag(e.pointerId)
      return
    }
    el.scrollLeft = drag.startLeft - (e.clientX - drag.startX)
  }

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    endDrag(e.pointerId)
  }

  return (
    <div className={cn('not-prose flex w-full gap-3', position && ROOT_DIRECTION[position], className)}>
      {position && (
        <div className={cn('relative shrink-0', isVertical ? 'w-20 self-stretch' : 'h-20 w-full')}>
          <div
            ref={listRef}
            className={cn(
              'absolute inset-0 flex gap-2 scrollbar-none [&::-webkit-scrollbar]:hidden',
              isVertical ? 'flex-col overflow-y-auto' : 'flex-row overflow-x-auto',
            )}
          >
            {images.map((image, i) => (
              <button
                key={i}
                ref={(el: HTMLButtonElement | null) => {
                  thumbRefs.current[i] = el
                }}
                type='button'
                aria-label={format(t.carousel.goTo, { n: i + 1 })}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => goToIndex(i)}
                className={cn(
                  'inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden border-2 bg-transparent p-0 aspect-square outline-none transition-[opacity,border-color] select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:translate-y-px',
                  isVertical ? 'h-auto w-full' : 'h-full w-auto',
                  i === index ? 'border-foreground' : 'border-transparent opacity-80 hover:opacity-100',
                )}
              >
                <img src={image} alt='' draggable={false} className='size-full object-cover' />
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className={cn(
          'group/carousel relative aspect-square overflow-hidden border bg-black/50 backdrop-blur-[1px]',
          isVertical ? 'flex-1' : 'w-full',
        )}
      >
        {!ready && (
          <img
            src={start}
            alt=''
            aria-hidden='true'
            draggable={false}
            className='pointer-events-none absolute inset-0 size-full object-cover'
          />
        )}
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onLostPointerCapture={onPointerEnd}
          className={cn(
            'absolute inset-0 flex snap-x snap-mandatory overflow-x-auto select-none cursor-grab active:cursor-grabbing scrollbar-none [&::-webkit-scrollbar]:hidden',
            !ready && 'invisible',
          )}
        >
          {slides.map((image, s) => (
            <div key={s} aria-hidden={s === 0 || s === total + 1} className='size-full shrink-0 snap-start'>
              <img
                src={image}
                alt={format(t.carousel.image, { n: s === 0 ? total : s === total + 1 ? 1 : s })}
                draggable={false}
                className='pointer-events-none size-full object-contain'
              />
            </div>
          ))}
        </div>

        <Button
          type='button'
          variant='secondary'
          size='icon-lg'
          aria-label={t.carousel.previous}
          onClick={() => slideBy(-1)}
          className='absolute inset-y-0 left-3 my-auto opacity-0 transition-opacity select-none group-hover/carousel:opacity-100 focus-visible:opacity-100 active:translate-y-0'
        >
          <IconChevronLeft />
        </Button>

        <Button
          type='button'
          variant='secondary'
          size='icon-lg'
          aria-label={t.carousel.next}
          onClick={() => slideBy(1)}
          className='absolute inset-y-0 right-3 my-auto opacity-0 transition-opacity select-none group-hover/carousel:opacity-100 focus-visible:opacity-100 active:translate-y-0'
        >
          <IconChevronRight />
        </Button>

        <div className='absolute right-3 bottom-3 flex items-center bg-black/60 backdrop-blur-sm overflow-hidden'>
          <div className='pointer-events-none pl-3 pr-2 text-[11px] text-white tabular-nums'>
            {index + 1} / {total}
          </div>
          <Button
            type='button'
            variant='secondary'
            size='icon-sm'
            aria-label={t.carousel.fullscreen}
            onClick={() => setFullscreen(true)}
            className='bg-black/50 text-white hover:bg-black/70 rounded-none'
          >
            <IconArrowsDiagonal />
          </Button>
        </div>
      </div>

      {ready &&
        createPortal(
          <AnimatePresence>
            {fullscreen && (
              <motion.div
                key='fullscreen'
                role='dialog'
                aria-modal='true'
                aria-label={`${index + 1} / ${total}`}
                onClick={() => setFullscreen(false)}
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
                    slideBy(-1)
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
                    slideBy(1)
                  }}
                  className='absolute top-1/2 right-4 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center bg-black/50 text-white transition-colors hover:bg-black/70 md:top-0 md:right-0 md:bottom-0 md:h-auto md:w-32 md:translate-y-0 md:justify-end md:rounded-none md:bg-transparent md:pr-4 md:text-white/70 md:hover:bg-transparent md:hover:text-white'
                >
                  <IconChevronRight className='size-5 md:size-12' stroke={2} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}
