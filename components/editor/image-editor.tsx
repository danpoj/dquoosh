'use client'

import type { UploadedImage } from '@/components/upload/image-uploader'
import type { Compression } from '@/hooks/use-compressed-image'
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
  onRemove: () => void
  className?: string
}

/** 설정 패널과 결과 패널을 세로로 쌓는다. 압축 결과는 캐러셀도 쓰므로 갤러리에서 받아 온다 */
export function ImageEditor({ image, compression, className, ...panelProps }: Props) {

  return (
    <div className={cn('flex flex-col', className)}>
      {/* 높이가 모자라면 설정 패널만 줄어들고(내부 스크롤), 결과 패널은 항상 다 보인다. 좁은 화면에서는 위 테두리만 남긴다 */}
      <EditPanel image={image} {...panelProps} className='min-h-0 shadow-2xl max-md:border-x-0 max-md:border-b-0' />
      <ResultPanel
        originalSize={image.file.size}
        baseName={image.file.name.replace(/\.[^.]+$/, '')}
        result={compression.result}
        pending={compression.pending}
        error={compression.error}
        className='shrink-0 shadow-2xl max-md:border-x-0 max-md:border-b-0'
      />
    </div>
  )
}
