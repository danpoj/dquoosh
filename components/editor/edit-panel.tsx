'use client'

import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconCopy,
  IconDownload,
  IconRestore,
  IconTrash,
} from '@tabler/icons-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { UploadedImage } from '@/components/upload/image-uploader'
import { useCompressedImage, type CompressResult } from '@/hooks/use-compressed-image'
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
  const compression = useCompressedImage(file, settings)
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
        <div className='flex shrink-0 gap-1'>
          <IconAction label='설정 초기화' onClick={() => onSettingsChange({ ...DEFAULT_SETTINGS })}>
            <IconRestore />
          </IconAction>
          <IconAction label='이 이미지 삭제' onClick={onRemove}>
            <IconTrash />
          </IconAction>
        </div>
      </div>

      {/* 패널이 화면 높이를 넘지 않도록 옵션 영역만 스크롤한다. 헤더와 결과 영역은 항상 보인다 */}
      <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
        <PanelSection title='Edit'>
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

        <PanelSection title='Compress'>
          <SelectOption
            label='형식'
            value={settings.codec}
            items={CODEC_ITEMS}
            onValueChange={(codec) => onSettingsChange({ ...settings, codec })}
          />
          <CodecOptionsForm codec={settings.codec} options={settings.options} onChange={changeCodecOptions} />
        </PanelSection>
      </div>

      <div className='flex flex-col gap-3 border-t p-4'>
        <ResultSummary
          originalSize={file.size}
          baseName={file.name.replace(/\.[^.]+$/, '')}
          result={compression.result}
          pending={compression.pending}
          error={compression.error}
        />
        <Button
          variant='outline'
          size='lg'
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
      <h3 className='flex h-10 items-center gap-2 border-b bg-muted/50 px-4 font-mono text-[11px] font-normal tracking-[0.2em] text-muted-foreground uppercase'>
        <span aria-hidden='true' className='size-1.5 bg-foreground' />
        {title}
      </h3>
      <FieldGroup className='gap-5 p-4'>{children}</FieldGroup>
    </section>
  )
}

function IconAction({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant='ghost' size='icon-sm' aria-label={label} onClick={onClick} />}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function ResultSummary({
  originalSize,
  baseName,
  result,
  pending,
  error,
}: {
  originalSize: number
  baseName: string
  result: CompressResult | undefined
  pending: boolean
  error: string | undefined
}) {
  const size = result?.blob.size
  const ratio = size === undefined ? null : Math.round((1 - size / originalSize) * 100)
  const ready = result && !pending

  return (
    <div className='flex items-stretch gap-2'>
      <div
        aria-live='polite'
        aria-busy={pending}
        className={cn('flex min-w-0 flex-1 items-stretch border transition-opacity', pending && result && 'opacity-60')}
      >
        <div className='flex w-24 shrink-0 items-center justify-center gap-0.5 bg-foreground text-background'>
          {ratio === null ? (
            <span className='text-2xl font-semibold'>—</span>
          ) : (
            <>
              {ratio >= 0 ? (
                <IconArrowDown aria-label='감소' className='size-4' stroke={2.5} />
              ) : (
                <IconArrowUp aria-label='증가' className='size-4' stroke={2.5} />
              )}
              <span className='text-2xl font-semibold tabular-nums'>{Math.abs(ratio)}</span>
              <span className='self-start pt-3 text-[11px]'>%</span>
            </>
          )}
        </div>
        <div className='flex min-w-0 flex-col justify-center gap-1 px-3 py-2.5'>
          {error ? (
            <p role='alert' className='text-xs font-normal text-destructive'>
              {error}
            </p>
          ) : (
            <>
              <p className='flex items-center gap-1.5 text-sm font-semibold tabular-nums'>
                {pending && <Spinner className='size-3.5' />}
                {size !== undefined ? formatBytes(size) : pending ? '압축 중…' : '—'}
              </p>
              <p className='truncate font-mono text-[11px] font-normal text-muted-foreground tabular-nums'>
                원본 {formatBytes(originalSize)}
                {result && result.width > 0 && ` · ${result.width}×${result.height}`}
              </p>
            </>
          )}
        </div>
      </div>

      {ready ? (
        <Button
          size='icon-lg'
          aria-label='변환된 이미지 다운로드'
          className='h-auto w-14'
          nativeButton={false}
          render={<a href={result.url} download={`${baseName}.${result.extension}`} />}
        >
          <IconDownload />
        </Button>
      ) : (
        <Button size='icon-lg' aria-label='변환된 이미지 다운로드' className='h-auto w-14' disabled>
          <IconDownload />
        </Button>
      )}
    </div>
  )
}
