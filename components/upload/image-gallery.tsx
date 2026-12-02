'use client'

import { IconPhotoFilled, IconPhotoPlus, IconX } from '@tabler/icons-react'
import { useRef, useState } from 'react'
import { useSnapshot } from 'valtio'
import { BrandLogo } from '@/components/brand-logo'
import { Carousel } from '@/components/carousel'
import { ImageEditor } from '@/components/editor/image-editor'
import { useI18n } from '@/components/i18n-provider'
import { RoundAction } from '@/components/round-action'
import { SettingsDrawer } from '@/components/settings-drawer'
import { previewUrl, useCompressedImage, useCompressionStore } from '@/hooks/use-compressed-image'
import { useDownloadAll } from '@/hooks/use-download-all'
import type { ImageSettings } from '@/lib/compress/settings'
import { cn } from '@/lib/utils'
import { settingsStore, toCarouselPosition, type ThumbnailPosition } from '@/lib/settings-store'
import { ImageList } from './image-list'
import type { UploadedImage } from './image-uploader'
import { PatternBackground } from './pattern-background'

const CAROUSEL_SIZE: Record<ThumbnailPosition, string> = {
  top: 'max-w-[calc(100dvh-13.75rem)] max-sm:max-w-[calc(50dvh-11.75rem)]',
  bottom: 'max-w-[calc(100dvh-13.75rem)] max-sm:max-w-[calc(50dvh-11.75rem)]',
  left: 'max-w-[calc(100dvh-2.25rem)] max-sm:max-w-[calc(50dvh-0.25rem)]',
  right: 'max-w-[calc(100dvh-2.25rem)] max-sm:max-w-[calc(50dvh-0.25rem)]',
  none: 'max-w-[calc(100dvh-8rem)] max-sm:max-w-[calc(50dvh-6rem)]',
}

type Props = {
  images: UploadedImage[]
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  onClear: () => void
  onSettingsChange: (id: string, settings: ImageSettings) => void
  onApplyToAll: (sourceId: string) => void
  allApplied: boolean
}

export function ImageGallery({ images, onAdd, onRemove, onClear, onSettingsChange, onApplyToAll, allApplied }: Props) {
  const { t, plural } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)

  const [selection, setSelection] = useState({ count: images.length, index: 0 })
  const index = selection.count === images.length ? Math.min(selection.index, images.length - 1) : 0
  const current = images[index]
  const select = (next: number) => setSelection({ count: images.length, index: next })

  const { store, entries } = useCompressionStore()
  const compression = useCompressedImage(store, entries, current)
  const { downloadAll, progress: downloadAllProgress } = useDownloadAll(store, images)
  const { viewMode, thumbnailPosition } = useSnapshot(settingsStore)

  return (
    <main id='main' className='relative isolate h-dvh w-full overflow-hidden bg-background'>
      <PatternBackground />
      <h1 className='sr-only'>{plural(t.gallery.heading, images.length)}</h1>

      {viewMode === 'list' ? (
        <div className='absolute inset-x-4 top-20 bottom-[calc(50dvh+1rem)] overflow-y-auto overscroll-contain scrollbar-none sm:top-24 sm:right-100 sm:bottom-6 sm:left-6 [&::-webkit-scrollbar]:hidden'>
          <ImageList images={images} entries={entries} selectedIndex={index} onSelect={select} className='p-1' />
        </div>
      ) : (
        <div className='absolute inset-x-0 top-20 bottom-[calc(50dvh+1rem)] flex items-center justify-center px-4 sm:inset-y-0 sm:pr-[25rem] sm:pl-[clamp(1rem,100vw_-_100dvh_-_11.25rem,25rem)]'>
          <Carousel
            key={images.length}
            images={images.map((image, i) => previewUrl(entries, image, i === index))}
            position={toCarouselPosition(thumbnailPosition)}
            initialIndex={index}
            onIndexChange={select}
            className={cn('max-h-full', CAROUSEL_SIZE[thumbnailPosition])}
          />
        </div>
      )}

      <div className='absolute top-4 left-4 flex h-12 items-center gap-1.5 sm:top-6 sm:left-6'>
        <BrandLogo className='size-9' />
        <p translate='no' className='mt-1.5 text-xl font-semibold tracking-tight text-foreground'>
          dquoosh
        </p>
      </div>

      <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
        <SettingsDrawer />
        <RoundAction label={t.gallery.add} blob='purple' onClick={() => inputRef.current?.click()}>
          <IconPhotoFilled className='size-5' />
        </RoundAction>
        <RoundAction label={t.gallery.clear} blob='red' onClick={onClear}>
          <IconX className='size-5 stroke-3' />
        </RoundAction>
        <input
          ref={inputRef}
          type='file'
          name='images'
          accept='image/*'
          multiple
          hidden
          onChange={(e) => {
            onAdd(Array.from(e.currentTarget.files ?? []))
            e.currentTarget.value = ''
          }}
        />
      </div>

      {current && (
        <ImageEditor
          image={current}
          compression={compression}
          imageCount={images.length}
          onSettingsChange={(settings) => onSettingsChange(current.id, settings)}
          onApplyToAll={() => onApplyToAll(current.id)}
          allApplied={allApplied}
          downloadAllProgress={downloadAllProgress}
          onDownloadAll={downloadAll}
          onRemove={() => {
            store.delete(current.id)
            onRemove(current.id)
          }}
          className='absolute inset-x-0 bottom-0 max-h-[50dvh] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-7.5rem)] sm:w-88 sm:gap-3'
        />
      )}
    </main>
  )
}
