'use client'

import { IconPhotoFilled, IconPhotoPlus, IconX } from '@tabler/icons-react'
import { useRef, useState, type ReactNode } from 'react'
import { Carousel } from '@/components/carousel'
import { ImageEditor } from '@/components/editor/image-editor'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { previewUrl, useCompressedImage, useCompressionStore } from '@/hooks/use-compressed-image'
import { useDownloadAll } from '@/hooks/use-download-all'
import type { ImageSettings } from '@/lib/compress/settings'
import type { UploadedImage } from './image-uploader'
import { PatternBackground } from './pattern-background'

type Props = {
  images: UploadedImage[]
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  onClear: () => void
  onSettingsChange: (id: string, settings: ImageSettings) => void
  onApplyToAll: (sourceId: string) => void
}

export function ImageGallery({ images, onAdd, onRemove, onClear, onSettingsChange, onApplyToAll }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const [selection, setSelection] = useState({ count: images.length, index: 0 })
  const index = selection.count === images.length ? Math.min(selection.index, images.length - 1) : 0
  const current = images[index]

  const { store, entries } = useCompressionStore()
  const compression = useCompressedImage(store, entries, current)
  const { downloadAll, progress: downloadAllProgress } = useDownloadAll(store, images)

  return (
    <main id='main' className='relative isolate h-dvh w-full overflow-hidden bg-neutral-950'>
      <PatternBackground />
      <h1 className='sr-only'>이미지 {images.length}장 편집</h1>

      <div className='absolute inset-x-0 top-20 bottom-[calc(50dvh+1rem)] flex items-center justify-center px-4 sm:inset-y-0 sm:pr-[25rem] sm:pl-[clamp(1rem,100vw_-_100dvh_-_11.25rem,25rem)]'>
        <Carousel
          key={images.length}
          images={images.map((image, i) => previewUrl(entries, image, i === index))}
          position='top'
          onIndexChange={(next) => setSelection({ count: images.length, index: next })}
          className='max-h-full max-w-[calc(100dvh-13.75rem)] max-sm:max-w-[calc(50dvh-11.75rem)]'
        />
      </div>

      <div className='absolute top-4 left-4 flex h-12 items-center gap-1.5 sm:top-6 sm:left-6'>
        <img src='/brand.svg' alt='' className='size-9' />
        <p translate='no' className='mt-1.5 text-xl font-semibold tracking-tight text-white'>
          dquoosh
        </p>
      </div>

      <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
        <RoundAction label='이미지 추가' blob='purple' onClick={() => inputRef.current?.click()}>
          <IconPhotoFilled className='size-5' />
        </RoundAction>
        <RoundAction label='전부 지우기' blob='red' onClick={onClear}>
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

function RoundAction({
  label,
  blob,
  onClick,
  children,
}: {
  label: string
  blob: 'blue' | 'green' | 'orange' | 'purple' | 'red'
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant='ghost'
            size='icon-lg'
            aria-label={label}
            onClick={onClick}
            style={{ backgroundImage: `url(/blobs/blob-${blob}.svg)` }}
            className='size-12 rounded-full bg-transparent bg-contain bg-center bg-no-repeat text-white drop-shadow-sm transition-transform hover:scale-110 hover:bg-transparent hover:text-white active:scale-95 dark:hover:bg-transparent'
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}
