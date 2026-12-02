'use client'

import { IconRestore, IconTrash } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { UploadedImage } from '@/components/upload/image-uploader'
import {
  CODECS,
  DEFAULT_SETTINGS,
  OPAQUE_CODECS,
  type CodecOptions,
  type ImageSettings,
  type ResizeSettings,
} from '@/lib/compress/settings'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'
import { ApplyAllButton } from './apply-all-button'
import { CodecOptionsForm } from './codec-options'
import { Reveal, SelectOption, SwitchOption } from './option-fields'
import { ResizeOptions } from './resize-options'

type Props = {
  image: UploadedImage
  imageCount: number
  onSettingsChange: (settings: ImageSettings) => void
  onApplyToAll: () => void
  allApplied: boolean
  onRemove: () => void
  className?: string
}

export function EditPanel({
  image,
  imageCount,
  onSettingsChange,
  onApplyToAll,
  allApplied,
  onRemove,
  className,
}: Props) {
  const { t, locale } = useI18n()
  const { file, dimensions, settings } = image

  const isOriginal = settings.codec === 'original'
  const codecItems = CODECS.map(({ label, value }) => ({
    label: value === 'original' ? t.editor.original : label,
    value,
  }))

  const changeResize = (patch: Partial<ResizeSettings>) =>
    onSettingsChange({ ...settings, resize: { ...settings.resize, ...patch } })

  const changeCodecOptions = <K extends keyof CodecOptions>(codec: K, patch: Partial<CodecOptions[K]>) =>
    onSettingsChange({
      ...settings,
      options: { ...settings.options, [codec]: { ...settings.options[codec], ...patch } },
    })

  return (
    <aside aria-label={t.editor.label} className={cn('flex flex-col border bg-background', className)}>
      <div className='flex items-start justify-between gap-3 border-b px-4 py-3.5'>
        <div className='min-w-0'>
          <p className='truncate text-sm font-semibold' title={file.name}>
            {file.name}
          </p>
          <p className='mt-1 text-[11px] font-normal text-muted-foreground tabular-nums'>
            {dimensions ? `${dimensions.width}×${dimensions.height}` : '—'} · {formatBytes(file.size, locale)}
          </p>
        </div>
        <div className='flex shrink-0 gap-1.5'>
          <IconAction label={t.editor.reset} blob='blue' onClick={() => onSettingsChange({ ...DEFAULT_SETTINGS })}>
            <IconRestore />
          </IconAction>
          <IconAction label={t.editor.remove} blob='red' onClick={onRemove}>
            <IconTrash />
          </IconAction>
        </div>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
        <PanelSection title={t.editor.editSection}>
          <SwitchOption
            label={t.editor.resize}
            description={isOriginal ? t.editor.resizeOriginal : !dimensions ? t.editor.resizeNoSize : undefined}
            checked={settings.resize.enabled && !isOriginal}
            disabled={isOriginal || !dimensions}
            onCheckedChange={(enabled) => changeResize({ enabled })}
          />
          <Reveal show={settings.resize.enabled && !isOriginal && !!dimensions}>
            {dimensions && (
              <ResizeOptions
                resize={settings.resize}
                source={dimensions}
                supportsTransparency={!OPAQUE_CODECS.includes(settings.codec)}
                onChange={changeResize}
              />
            )}
          </Reveal>
        </PanelSection>

        <PanelSection title={t.editor.compressSection}>
          <SelectOption
            label={t.editor.format}
            value={settings.codec}
            items={codecItems}
            onValueChange={(codec) => onSettingsChange({ ...settings, codec })}
          />
          <CodecOptionsForm codec={settings.codec} options={settings.options} onChange={changeCodecOptions} />
        </PanelSection>
      </div>

      <div className='border-t p-4'>
        <ApplyAllButton imageCount={imageCount} allApplied={allApplied} onApply={onApplyToAll} />
      </div>
    </aside>
  )
}

function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='border-b last:border-b-0'>
      <h3 className='flex h-10 items-center gap-2 border-b bg-linear-to-tr from-neutral-100 to-white dark:from-neutral-800 dark:to-neutral-900 px-4 text-sm font-black tracking-[0.15em] text-foreground uppercase'>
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
