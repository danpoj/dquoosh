'use client'

import { IconPhotoPlus, IconTrash } from '@tabler/icons-react'
import { useRef, useState, type ReactNode } from 'react'
import { Carousel } from '@/components/carousel'
import { EditPanel } from '@/components/editor/edit-panel'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { ImageSettings } from '@/lib/compress/settings'
import { formatBytes } from '@/lib/format'
import type { UploadedImage } from './image-uploader'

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
  const totalBytes = images.reduce((sum, { file }) => sum + file.size, 0)

  // 캐러셀은 이미지 수가 바뀌면 key 로 다시 마운트되어 0번으로 돌아간다. 같은 기준으로 선택 인덱스도 초기화한다.
  const [selection, setSelection] = useState({ count: images.length, index: 0 })
  const index = selection.count === images.length ? Math.min(selection.index, images.length - 1) : 0
  const current = images[index]

  return (
    <main id='main' className='relative h-dvh w-full overflow-hidden bg-muted/40'>
      <h1 className='sr-only'>이미지 {images.length}장 편집</h1>

      {/* 가운데: 캐러셀. 패널과 겹칠 만큼 화면이 좁으면 패널 왼쪽 영역의 가운데로 옮긴다 */}
      <div className='absolute inset-x-0 top-20 bottom-[calc(50dvh+1rem)] flex items-center justify-center px-4 lg:inset-y-0 lg:right-[27rem] min-[1320px]:right-0'>
        <Carousel
          key={images.length}
          images={images.map((image) => image.url)}
          position='left'
          onIndexChange={(next) => setSelection({ count: images.length, index: next })}
          // 썸네일 열(5rem) + 간격(0.75rem) + 3:4 본문이 화면 높이(여백 8rem 제외)에 들어가도록 너비를 제한
          className='max-h-full max-w-[min(30rem,calc((100dvh-8rem)*0.75+5.75rem))] max-lg:max-w-[min(30rem,calc((50dvh-6rem)*0.75+5.75rem))]'
        />
      </div>

      {/* 왼쪽 위: 요약 */}
      <div className='absolute top-4 left-4 flex h-12 flex-col justify-center sm:top-6 sm:left-6'>
        <p className='font-mono text-[11px] font-normal tracking-[0.2em] text-muted-foreground uppercase'>Selected</p>
        <p aria-live='polite' className='mt-1 text-sm font-semibold tabular-nums'>
          {images.length}장 · {formatBytes(totalBytes)}
        </p>
      </div>

      {/* 오른쪽 위: 동작 버튼 */}
      <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
        <RoundAction label='전부 지우기' variant='outline' onClick={onClear}>
          <IconTrash className='size-5' />
        </RoundAction>
        <RoundAction label='이미지 추가' onClick={() => inputRef.current?.click()}>
          <IconPhotoPlus className='size-5' />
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

      {/* 오른쪽 아래: 설정 패널 */}
      {current && (
        <EditPanel
          image={current}
          imageCount={images.length}
          onSettingsChange={(settings) => onSettingsChange(current.id, settings)}
          onApplyToAll={() => onApplyToAll(current.id)}
          onRemove={() => onRemove(current.id)}
          className='absolute inset-x-0 bottom-0 max-h-[50dvh] border-x-0 border-b-0 shadow-2xl lg:inset-x-auto lg:right-6 lg:bottom-6 lg:max-h-[calc(100dvh-7.5rem)] lg:w-100 lg:border'
        />
      )}
    </main>
  )
}

function RoundAction({
  label,
  variant = 'default',
  onClick,
  children,
}: {
  label: string
  variant?: 'default' | 'outline'
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant={variant}
            size='icon-lg'
            aria-label={label}
            onClick={onClick}
            className='size-12 rounded-full shadow-sm'
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}
