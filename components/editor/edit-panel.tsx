'use client'

import { IconCheck, IconCopy, IconRestore, IconTrash } from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { UploadedImage } from '@/components/upload/image-uploader'
import {
  CODECS,
  DEFAULT_SETTINGS,
  type CodecOptions,
  type ImageSettings,
  type ResizeSettings,
} from '@/lib/compress/settings'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CodecOptionsForm } from './codec-options'
import { SelectOption, SwitchOption } from './option-fields'
import { ResizeOptions } from './resize-options'

const CODEC_ITEMS = CODECS.map(({ label, value }) => ({ label, value }))

type Props = {
  image: UploadedImage
  imageCount: number
  onSettingsChange: (settings: ImageSettings) => void
  onApplyToAll: () => void
  onRemove: () => void
  className?: string
}

export function EditPanel({ image, imageCount, onSettingsChange, onApplyToAll, onRemove, className }: Props) {
  const { file, dimensions, settings } = image
  // 적용 직후의 설정 객체를 기억해 두면, 설정을 다시 바꾸는 순간 "적용됨" 표시가 자연스럽게 사라진다
  const [appliedSettings, setAppliedSettings] = useState<ImageSettings | null>(null)
  const applied = appliedSettings === settings

  const isOriginal = settings.codec === 'original'

  const changeResize = (patch: Partial<ResizeSettings>) =>
    onSettingsChange({ ...settings, resize: { ...settings.resize, ...patch } })

  const changeCodecOptions = <K extends keyof CodecOptions>(codec: K, patch: Partial<CodecOptions[K]>) =>
    onSettingsChange({
      ...settings,
      options: { ...settings.options, [codec]: { ...settings.options[codec], ...patch } },
    })

  return (
    <aside aria-label='이미지 변환 설정' className={cn('flex flex-col border bg-background', className)}>
      <div className='flex items-start justify-between gap-3 border-b px-4 py-3.5'>
        <div className='min-w-0'>
          <p className='truncate text-sm font-semibold' title={file.name}>
            {file.name}
          </p>
          <p className='mt-1 font-mono text-[11px] font-normal text-muted-foreground tabular-nums'>
            {dimensions ? `${dimensions.width}×${dimensions.height}` : '—'} · {formatBytes(file.size)}
          </p>
        </div>
        <div className='flex shrink-0 gap-1.5'>
          <IconAction label='설정 초기화' blob='blue' onClick={() => onSettingsChange({ ...DEFAULT_SETTINGS })}>
            <IconRestore />
          </IconAction>
          <IconAction label='이 이미지 삭제' blob='red' onClick={onRemove}>
            <IconTrash />
          </IconAction>
        </div>
      </div>

      {/* 패널이 화면 높이를 넘지 않도록 옵션 영역만 스크롤한다. 헤더와 하단 버튼은 항상 보인다 */}
      <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
        <PanelSection title='편집'>
          <SwitchOption
            label='리사이즈'
            description={
              isOriginal
                ? '원본 유지에서는 리사이즈를 쓸 수 없어요.'
                : !dimensions
                  ? '이미지 크기를 읽을 수 없어 리사이즈를 쓸 수 없어요.'
                  : undefined
            }
            checked={settings.resize.enabled && !isOriginal}
            disabled={isOriginal || !dimensions}
            onCheckedChange={(enabled) => changeResize({ enabled })}
          />
          {settings.resize.enabled && !isOriginal && dimensions && (
            <ResizeOptions resize={settings.resize} source={dimensions} onChange={changeResize} />
          )}
        </PanelSection>

        <PanelSection title='압축'>
          <SelectOption
            label='형식'
            value={settings.codec}
            items={CODEC_ITEMS}
            onValueChange={(codec) => onSettingsChange({ ...settings, codec })}
          />
          <CodecOptionsForm codec={settings.codec} options={settings.options} onChange={changeCodecOptions} />
        </PanelSection>
      </div>

      <div className='border-t p-4'>
        <Button
          variant='outline'
          size='lg'
          className='w-full'
          disabled={imageCount < 2}
          onClick={() => {
            onApplyToAll()
            setAppliedSettings(settings)
          }}
        >
          {applied ? (
            <IconCheck data-icon='inline-start' aria-hidden='true' />
          ) : (
            <IconCopy data-icon='inline-start' aria-hidden='true' />
          )}
          {applied ? `${imageCount}장 모두에 적용됨` : '현재 설정을 모든 이미지에 적용'}
        </Button>
      </div>
    </aside>
  )
}

function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='border-b last:border-b-0'>
      <h3 className='flex h-10 items-center gap-2 border-b bg-linear-to-tr from-neutral-100 to-white dark:from-neutral-800 dark:to-neutral-900 px-4 font-mono text-sm font-black tracking-[0.15em] text-foreground uppercase'>
        {title}
      </h3>
      <FieldGroup className='gap-5 p-4'>{children}</FieldGroup>
    </section>
  )
}

function IconAction({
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
            size='icon'
            aria-label={label}
            onClick={onClick}
            style={{ backgroundImage: `url(/blobs/blob-${blob}.svg)` }}
            className='rounded-full bg-transparent bg-contain bg-center bg-no-repeat text-white transition-transform hover:scale-110 hover:bg-transparent hover:text-white active:scale-95 dark:hover:bg-transparent'
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
