'use client'

import type { UploadedImage } from '@/components/upload/image-uploader'
import type { Compression } from '@/hooks/use-compressed-image'
import { baseNameOf, type DownloadAllProgress } from '@/hooks/use-download-all'
import type { ImageSettings } from '@/lib/compress/settings'
import { cn } from '@/lib/utils'
import { EditPanel } from './edit-panel'
import { ResultPanel } from './result-panel'

type Props = {
  image: UploadedImage
  compression: Compression
  imageCount: number
  onSettingsChange: (settings: ImageSettings) => void
  onApplyToAll: () => void
  allApplied: boolean
  onRemove: () => void
  downloadAllProgress: DownloadAllProgress | null
  onDownloadAll: () => void
  className?: string
}

export function ImageEditor({
  image,
  compression,
  downloadAllProgress,
  onDownloadAll,
  className,
  ...panelProps
}: Props) {
  return (
    <div className={cn('flex flex-col', className)}>
      <EditPanel image={image} {...panelProps} className='min-h-0 shadow-2xl max-sm:border-x-0 max-sm:border-b-0' />
      <ResultPanel
        originalSize={image.file.size}
        baseName={baseNameOf(image.file)}
        result={compression.result}
        pending={compression.pending}
        error={compression.error}
        imageCount={panelProps.imageCount}
        downloadAllProgress={downloadAllProgress}
        onDownloadAll={onDownloadAll}
        className='shrink-0 max-sm:p-3'
      />
    </div>
  )
}
