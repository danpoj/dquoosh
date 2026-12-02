'use client'

import { IconArrowDown, IconArrowUp } from '@tabler/icons-react'
import { useEffect, useRef } from 'react'
import { useI18n } from '@/components/i18n-provider'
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

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <ul
      className={cn(
        'grid grid-cols-3 content-start gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-3',
        className,
      )}
    >
      {images.map((image, i) => {
        const selected = i === selectedIndex
        return (
          <li key={image.id} className='[content-visibility:auto] [contain-intrinsic-size:auto_10rem]'>
            <button
              ref={selected ? selectedRef : undefined}
              type='button'
              aria-label={format(t.carousel.goTo, { n: i + 1 })}
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(i)}
              className={cn(
                'relative block aspect-square w-full cursor-pointer overflow-hidden border-2 bg-black/50 p-0 outline-none backdrop-blur-[1px] transition-[opacity,border-color] select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:translate-y-px',
                selected ? 'border-foreground' : 'border-transparent opacity-80 hover:opacity-100',
              )}
            >
              <img
                src={previewUrl(entries, image, selected)}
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
          </li>
        )
      })}
    </ul>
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
