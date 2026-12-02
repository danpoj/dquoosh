'use client'

import { IconArrowDown, IconArrowUp, IconArrowsDiagonal } from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { ImageLightbox } from '@/components/image-lightbox'
import { Button } from '@/components/ui/button'
import { previewUrl, type Entry } from '@/hooks/use-compressed-image'
import { cn } from '@/lib/utils'
import type { UploadedImage } from './image-uploader'

type Props = {
  images: UploadedImage[]
  entries: Map<string, Entry>
  selectedIndex: number
  onSelect: (index: number) => void
  className?: string
}

export function ImageList({ images, entries, selectedIndex, onSelect, className }: Props) {
  const { t, format } = useI18n()
  const selectedRef = useRef<HTMLButtonElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const urls = images.map((image, i) => previewUrl(entries, image, i === selectedIndex))
  const step = (delta: number) => onSelect((selectedIndex + delta + images.length) % images.length)

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <>
      <ul
        className={cn(
          'grid grid-cols-1 content-start gap-2 sm:grid-cols-[repeat(auto-fill,minmax(max(12rem,calc((100%_-_2.25rem)/4)),1fr))] sm:gap-3',
          className,
        )}
      >
        {images.map((image, i) => {
          const selected = i === selectedIndex
          return (
            <li
              key={image.id}
              className='group/item relative [content-visibility:auto] [contain-intrinsic-size:auto_12rem]'
            >
              <button
                ref={selected ? selectedRef : undefined}
                type='button'
                aria-label={format(t.carousel.goTo, { n: i + 1 })}
                aria-current={selected ? 'true' : undefined}
                onClick={() => onSelect(i)}
                className={cn(
                  'relative block aspect-square w-full cursor-pointer overflow-hidden border-2 bg-black/10 p-0 outline-none backdrop-blur-[1px] transition-[opacity,border-color] select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:translate-y-px',
                  selected ? 'border-foreground' : 'border-transparent opacity-80 hover:opacity-100',
                )}
              >
                <img
                  src={urls[i]}
                  alt={format(t.carousel.image, { n: i + 1 })}
                  loading='lazy'
                  decoding='async'
                  draggable={false}
                  className='size-full object-contain'
                />
                <span className='absolute top-1.5 left-1.5 bg-black/60 px-1.5 py-0.5 text-[11px] text-white tabular-nums backdrop-blur-sm'>
                  {i + 1}
                </span>
                <SavingBadge image={image} entry={entries.get(image.id)} />
              </button>
              <Button
                type='button'
                variant='secondary'
                size='icon-sm'
                aria-label={t.carousel.fullscreen}
                onClick={() => {
                  onSelect(i)
                  setFullscreen(true)
                }}
                className={cn(
                  'absolute top-1.5 right-1.5 rounded-none bg-black/60 text-white backdrop-blur-sm transition-opacity hover:bg-black/70 focus-visible:opacity-100 group-hover/item:opacity-100',
                  selected ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover/item:pointer-events-auto',
                )}
              >
                <IconArrowsDiagonal />
              </Button>
            </li>
          )
        })}
      </ul>
      <ImageLightbox
        images={urls}
        index={selectedIndex}
        open={fullscreen}
        onClose={() => setFullscreen(false)}
        onPrevious={() => step(-1)}
        onNext={() => step(1)}
      />
    </>
  )
}

function SavingBadge({ image, entry }: { image: UploadedImage; entry: Entry | undefined }) {
  const { t } = useI18n()
  if (!entry?.result || entry.settings !== image.settings) return null

  const ratio = Math.round((1 - entry.result.blob.size / image.file.size) * 100)
  const Icon = ratio >= 0 ? IconArrowDown : IconArrowUp

  return (
    <span
      className={cn(
        'absolute right-1.5 bottom-1.5 flex items-center gap-0.5 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums',
        ratio > 0 ? 'bg-sky-500' : ratio === 0 ? 'bg-neutral-500' : 'bg-red-500',
      )}
    >
      <Icon aria-label={ratio >= 0 ? t.result.decreased : t.result.increased} className='size-3 stroke-3' />
      {Math.abs(ratio)}%
    </span>
  )
}
