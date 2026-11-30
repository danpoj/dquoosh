'use client'

import { useState } from 'react'
import { useWindowFileDrop } from '@/hooks/use-window-file-drop'
import { DragOverlay } from './drag-overlay'
import { ImageGallery } from './image-gallery'
import { UploadZone } from './upload-zone'

export type UploadedImage = { id: string; file: File }

let nextId = 0

export function ImageUploader() {
  const [images, setImages] = useState<UploadedImage[]>([])

  const addFiles = (files: File[]) => {
    const added = files.filter((file) => file.type.startsWith('image/')).map((file) => ({ id: `${nextId++}`, file }))
    if (added.length > 0) setImages((prev) => [...prev, ...added])
  }

  const isDragging = useWindowFileDrop(addFiles)

  return (
    <>
      {images.length === 0 ? (
        <UploadZone onFiles={addFiles} />
      ) : (
        <ImageGallery
          images={images}
          onAdd={addFiles}
          onRemove={(id) => setImages((prev) => prev.filter((image) => image.id !== id))}
          onClear={() => setImages([])}
        />
      )}
      <DragOverlay visible={isDragging} />
    </>
  )
}
