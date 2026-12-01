'use client'

import { IconPhotoFilled, IconPhotoPlus, IconX } from '@tabler/icons-react'
import { useRef, useState, type ReactNode } from 'react'
import { Carousel } from '@/components/carousel'
import { ImageEditor } from '@/components/editor/image-editor'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { previewUrl, useCompressedImage, useCompressionStore } from '@/hooks/use-compressed-image'
import { useDownloadAll } from '@/hooks/use-download-all'
import type { ImageSettings } from '@/lib/compress/settings'
import type { UploadedImage } from './image-uploader'
import { PatternBackground } from './pattern-background'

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

  // 캐러셀은 이미지 수가 바뀌면 key 로 다시 마운트되어 0번으로 돌아간다. 같은 기준으로 선택 인덱스도 초기화한다.
  const [selection, setSelection] = useState({ count: images.length, index: 0 })
  const index = selection.count === images.length ? Math.min(selection.index, images.length - 1) : 0
  const current = images[index]

  // 압축은 선택된 이미지만 돌리고, 결과는 이미지별로 남겨 캐러셀에 보여 준다
  const { store, entries } = useCompressionStore()
  const compression = useCompressedImage(store, entries, current)
  const { downloadAll, progress: downloadAllProgress } = useDownloadAll(store, images)

  return (
    <main id='main' className='relative isolate h-dvh w-full overflow-hidden bg-neutral-950'>
      <PatternBackground />
      <h1 className='sr-only'>이미지 {images.length}장 편집</h1>

      {/*
        가운데: 캐러셀. 오른쪽 패널 자리(25rem)는 비워 두고, 왼쪽 여백은 캐러셀이 들어갈 만큼만 줄인다.
        화면이 넉넉하면 왼쪽 여백도 25rem 이 되어 화면 정가운데에, 좁으면 패널 왼쪽 영역에 놓인다.
        (100vw - 25rem - 캐러셀 최대 너비(100dvh - 13.75rem) = 100vw - 100dvh - 11.25rem)
      */}
      <div className='absolute inset-x-0 top-20 bottom-[calc(50dvh+1rem)] flex items-center justify-center px-4 sm:inset-y-0 sm:pr-[25rem] sm:pl-[clamp(1rem,100vw_-_100dvh_-_11.25rem,25rem)]'>
        <Carousel
          key={images.length}
          images={images.map((image, i) => previewUrl(entries, image, i === index))}
          position='top'
          onIndexChange={(next) => setSelection({ count: images.length, index: next })}
          // 썸네일 줄(5rem) + 간격(0.75rem) + 정사각형 본문이 화면 높이(위아래 여백 8rem 제외)에 들어가도록 너비를 제한
          className='max-h-full max-w-[calc(100dvh-13.75rem)] max-sm:max-w-[calc(50dvh-11.75rem)]'
        />
      </div>

      {/* 왼쪽 위: 브랜드 */}
      <div className='absolute top-4 left-4 flex h-12 items-center gap-1.5 sm:top-6 sm:left-6'>
        <img src='/brand.svg' alt='' className='size-9' />
        <p translate='no' className='mt-1.5 text-xl font-semibold tracking-tight text-white'>
          dquoosh
        </p>
      </div>

      {/* 오른쪽 위: 동작 버튼 */}
      <div className='absolute top-4 right-4 flex gap-2 sm:top-6 sm:right-6'>
        <RoundAction label='이미지 추가' blob='purple' onClick={() => inputRef.current?.click()}>
          <IconPhotoFilled className='size-5' />
        </RoundAction>
        <RoundAction label='전부 지우기' blob='red' onClick={onClear}>
          <IconX className='size-5 stroke-3' />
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

      {/* 오른쪽 아래: 설정 패널 + 결과 패널 */}
      {current && (
        <ImageEditor
          image={current}
          compression={compression}
          imageCount={images.length}
          onSettingsChange={(settings) => onSettingsChange(current.id, settings)}
          onApplyToAll={() => onApplyToAll(current.id)}
          downloadAllProgress={downloadAllProgress}
          onDownloadAll={downloadAll}
          onRemove={() => {
            store.delete(current.id)
            onRemove(current.id)
          }}
          className='absolute inset-x-0 bottom-0 max-h-[50dvh] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-7.5rem)] sm:w-88 sm:gap-3'
        />
      )}
    </main>
  )
}

function RoundAction({
  label,
  blob,
  onClick,
  children,
}: {
  label: string
  blob: 'blue' | 'green' | 'orange' | 'purple' | 'red'
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant='ghost'
            size='icon-lg'
            aria-label={label}
            onClick={onClick}
            style={{ backgroundImage: `url(/blobs/blob-${blob}.svg)` }}
            className='size-12 rounded-full bg-transparent bg-contain bg-center bg-no-repeat text-white drop-shadow-sm transition-transform hover:scale-110 hover:bg-transparent hover:text-white active:scale-95 dark:hover:bg-transparent'
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}
