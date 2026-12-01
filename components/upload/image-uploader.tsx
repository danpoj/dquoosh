'use client'

import { useState } from 'react'
import { useWindowFileDrop } from '@/hooks/use-window-file-drop'
import { DragOverlay } from './drag-overlay'
import { ImageGallery } from './image-gallery'
import { SiteHeader } from './site-header'
import { UploadZone } from './upload-zone'

export type UploadedImage = { id: string; file: File; url: string }

let nextId = 0

export function ImageUploader() {
  const [images, setImages] = useState<UploadedImage[]>([])

  const addFiles = (files: File[]) => {
    const added = files
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({ id: `${nextId++}`, file, url: URL.createObjectURL(file) }))
    if (added.length > 0) setImages((prev) => [...prev, ...added])
  }

  const removeImage = (id: string) => {
    const target = images.find((image) => image.id === id)
    if (target) URL.revokeObjectURL(target.url)
    setImages((prev) => prev.filter((image) => image.id !== id))
  }

  const clearImages = () => {
    for (const image of images) URL.revokeObjectURL(image.url)
    setImages([])
  }

  const isDragging = useWindowFileDrop(addFiles)

  return (
    <div className='flex min-h-dvh flex-col'>
      {images.length > 0 && <SiteHeader />}
      {images.length === 0 ? (
        <UploadZone onFiles={addFiles} />
      ) : (
        <ImageGallery images={images} onAdd={addFiles} onRemove={removeImage} onClear={clearImages} />
      )}
      <DragOverlay visible={isDragging} />
    </div>
  )
}
