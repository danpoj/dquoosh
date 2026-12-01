'use client'

import { useRef } from 'react'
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
    <main>
      <header>
        <h1>이미지 {images.length}장</h1>
        <Button onClick={() => inputRef.current?.click()}>더 추가</Button>
        <Button variant='outline' onClick={onClear}>
          전부 지우기
        </Button>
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

      <ul className='grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))]'>
        {images.map(({ id, file }) => (
          <li key={id}>
            <Thumbnail file={file} />
            <span>{file.name}</span>
            <span>{formatBytes(file.size)}</span>
            <Button size='icon-xs' variant='secondary' aria-label={`${file.name} 삭제`} onClick={() => onRemove(id)}>
              ×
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
      className='aspect-square w-full object-cover'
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
