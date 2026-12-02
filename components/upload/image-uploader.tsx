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
  dimensions: Dimensions | null
  settings: ImageSettings
}

let nextId = 0

export function ImageUploader() {
  const [images, setImages] = useState<UploadedImage[]>([])
  const [appliedSnapshot, setAppliedSnapshot] = useState<Map<string, ImageSettings> | null>(null)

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
    const next = images.map((image) =>
      image.id === sourceId
        ? image
        : { ...image, settings: transferSettings(source.settings, source.dimensions, image.dimensions) },
    )
    setImages(next)
    setAppliedSnapshot(new Map(next.map((image) => [image.id, image.settings])))
  }

  // 일괄 적용 직후의 settings 참조와 모든 이미지가 그대로일 때만 "적용됨"으로 본다.
  // 어느 이미지든 수정되거나 새 이미지가 추가되면 참조가 달라져 자동으로 해제된다.
  const allApplied =
    images.length >= 2 &&
    appliedSnapshot !== null &&
    images.every((image) => appliedSnapshot.get(image.id) === image.settings)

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
          allApplied={allApplied}
        />
      )}
      <DragOverlay visible={isDragging} />
    </div>
  )
}
