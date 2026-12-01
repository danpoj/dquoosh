'use client'

import { IconPlus, IconTrash, IconX } from '@tabler/icons-react'
import { useRef } from 'react'
import { Carousel } from '@/components/carousel'
import { Button } from '@/components/ui/button'
import type { UploadedImage } from './image-uploader'

type Props = {
  images: UploadedImage[]
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  onClear: () => void
}

export function ImageGallery({ images, onAdd, onRemove, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const totalBytes = images.reduce((sum, { file }) => sum + file.size, 0)

  return (
    <main id='main' className='mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14'>
      <div className='flex flex-wrap items-end justify-between gap-6 border-b pb-6'>
        <div>
          <p className='font-mono text-[11px] font-normal tracking-[0.2em] text-muted-foreground uppercase'>Selected</p>
          <h1 className='mt-2 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl'>
            이미지 {images.length}장
          </h1>
          <p aria-live='polite' className='mt-1.5 text-sm font-normal text-muted-foreground tabular-nums'>
            총 {formatBytes(totalBytes)}
          </p>
        </div>

        <div className='flex gap-2'>
          <Button variant='outline' size='lg' onClick={onClear}>
            <IconTrash data-icon='inline-start' aria-hidden='true' />
            전부 지우기
          </Button>
          <Button size='lg' onClick={() => inputRef.current?.click()}>
            <IconPlus data-icon='inline-start' aria-hidden='true' />
            이미지 추가
          </Button>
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
      </div>

      <div className='mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]'>
        <Carousel key={images.length} images={images.map((image) => image.url)} position='bottom' />

        <section aria-labelledby='files-heading'>
          <div className='flex items-center justify-between pb-3'>
            <h2
              id='files-heading'
              className='font-mono text-[11px] font-normal tracking-[0.2em] text-muted-foreground uppercase'
            >
              Files
            </h2>
            <span className='font-mono text-[11px] font-normal text-muted-foreground tabular-nums'>
              {String(images.length).padStart(2, '0')}
            </span>
          </div>

          <ul className='grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] border-t border-l'>
            {images.map(({ id, file, url }) => (
              <li key={id} className='group relative border-r border-b'>
                <img
                  src={url}
                  alt={file.name}
                  width={320}
                  height={320}
                  loading='lazy'
                  decoding='async'
                  className='aspect-square w-full bg-muted object-cover'
                />
                <div className='flex min-w-0 items-baseline justify-between gap-2 px-3 py-2.5'>
                  <span className='min-w-0 truncate text-xs font-medium' title={file.name}>
                    {file.name}
                  </span>
                  <span className='shrink-0 font-mono text-[11px] font-normal text-muted-foreground tabular-nums'>
                    {formatBytes(file.size)}
                  </span>
                </div>
                <button
                  type='button'
                  aria-label={`${file.name} 삭제`}
                  onClick={() => onRemove(id)}
                  className='absolute top-2 right-2 flex size-7 items-center justify-center bg-background/90 text-foreground outline-none backdrop-blur-sm transition-[opacity,background-color,color] hover:bg-foreground hover:text-background focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 group-hover:opacity-100 pointer-fine:opacity-0'
                >
                  <IconX aria-hidden='true' className='size-4' />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}

const numberFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 })

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${numberFormat.format(bytes)} B`
  if (bytes < 1024 ** 2) return `${numberFormat.format(bytes / 1024)} KB`
  return `${numberFormat.format(bytes / 1024 ** 2)} MB`
}
