'use client'

import { useState } from 'react'
import { useWindowFileDrop } from '@/hooks/use-window-file-drop'
import { DEFAULT_SETTINGS, transferSettings, type Dimensions, type ImageSettings } from '@/lib/compress/settings'
import { DragOverlay } from './drag-overlay'
import { ImageGallery } from './image-gallery'
import { UploadZone } from './upload-zone'

export type UploadedImage = {
  id: string
  file: File
  url: string
  /** 브라우저가 디코딩하지 못하면 null */
  dimensions: Dimensions | null
  settings: ImageSettings
}

let nextId = 0

export function ImageUploader() {
  const [images, setImages] = useState<UploadedImage[]>([])

  const updateImage = (id: string, update: (image: UploadedImage) => UploadedImage) => {
    setImages((prev) => prev.map((image) => (image.id === id ? update(image) : image)))
  }

  const addFiles = (files: File[]) => {
    const added: UploadedImage[] = files
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({
        id: `${nextId++}`,
        file,
        url: URL.createObjectURL(file),
        dimensions: null,
        settings: DEFAULT_SETTINGS,
      }))
    if (added.length === 0) return
    setImages((prev) => [...prev, ...added])

    // 리사이즈 기본값·비율 계산에 쓸 원본 크기를 비동기로 읽는다
    for (const { id, file } of added) {
      createImageBitmap(file).then(
        (bitmap) => {
          const dimensions = { width: bitmap.width, height: bitmap.height }
          bitmap.close()
          updateImage(id, (image) => ({ ...image, dimensions }))
        },
        () => {},
      )
    }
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

  const changeSettings = (id: string, settings: ImageSettings) => {
    updateImage(id, (image) => ({ ...image, settings }))
  }

  const applyToAll = (sourceId: string) => {
    const source = images.find((image) => image.id === sourceId)
    if (!source) return
    setImages((prev) =>
      prev.map((image) =>
        image.id === sourceId
          ? image
          : { ...image, settings: transferSettings(source.settings, source.dimensions, image.dimensions) },
      ),
    )
  }

  const isDragging = useWindowFileDrop(addFiles)

  return (
    <div className='flex min-h-dvh flex-col'>
      {images.length === 0 ? (
        <UploadZone onFiles={addFiles} />
      ) : (
        <ImageGallery
          images={images}
          onAdd={addFiles}
          onRemove={removeImage}
          onClear={clearImages}
          onSettingsChange={changeSettings}
          onApplyToAll={applyToAll}
        />
      )}
      <DragOverlay visible={isDragging} />
    </div>
  )
}
