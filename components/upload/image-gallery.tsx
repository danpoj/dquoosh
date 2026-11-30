'use client'

import { useRef } from 'react'
import { ImagePlus, Trash2, X } from 'lucide-react'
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

  return (
    <main className='min-h-dvh bg-[#FFF6E5] p-4 text-[#111] md:p-8'>
      <header className='mb-6 flex flex-wrap items-center justify-between gap-3'>
        <h1 className='font-fun text-3xl'>이미지 {images.length}장</h1>
        <div className='flex gap-2'>
          <Button onClick={() => inputRef.current?.click()}>
            <ImagePlus /> 더 추가
          </Button>
          <Button variant='outline' onClick={onClear}>
            <Trash2 /> 전부 지우기
          </Button>
        </div>
        <input
          ref={inputRef}
          type='file'
          accept='image/*'
          multiple
          hidden
          onChange={(e) => {
            onAdd(Array.from(e.currentTarget.files ?? []))
            e.currentTarget.value = ''
          }}
        />
      </header>

      <ul className='grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4'>
        {images.map(({ id, file }) => (
          <li
            key={id}
            className='group animate-in fade-in zoom-in-95 relative overflow-hidden border-2 border-[#111] bg-white shadow-[4px_4px_0_#111]'
          >
            <Thumbnail file={file} />
            <div className='flex items-center justify-between gap-2 p-2 text-xs'>
              <span className='truncate'>{file.name}</span>
              <span className='shrink-0 text-[#111]/60'>{formatBytes(file.size)}</span>
            </div>
            <Button
              size='icon-xs'
              variant='secondary'
              aria-label={`${file.name} 삭제`}
              className='absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              onClick={() => onRemove(id)}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
    </main>
  )
}

function Thumbnail({ file }: { file: File }) {
  return (
    // blob URL 미리보기라 next/image 최적화 대상이 아님
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={file.name}
      decoding='async'
      className='aspect-square w-full bg-[#111]/5 object-cover'
      ref={(img) => {
        if (!img) return
        const url = URL.createObjectURL(file)
        img.src = url
        return () => URL.revokeObjectURL(url)
      }}
    />
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}
