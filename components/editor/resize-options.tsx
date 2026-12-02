'use client'

import { useId, useState } from 'react'
import { useI18n } from '@/components/i18n-provider'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { BASIC_RESIZE_METHODS, RESIZE_METHODS, type Dimensions, type ResizeSettings } from '@/lib/compress/settings'
import { AdvancedOptions, NumberInput, Reveal, SelectOption, SwitchOption } from './option-fields'

const MAX_SIZE = 16384
const PRESETS = [25, 33.33, 50, 100, 200, 300, 400]
export function ResizeOptions({
  resize,
  source,
  supportsTransparency,
  onChange,
}: {
  resize: ResizeSettings
  source: Dimensions
  supportsTransparency: boolean
  onChange: (patch: Partial<ResizeSettings>) => void
}) {
  const { t } = useI18n()
  const widthId = useId()
  const heightId = useId()
  const width = resize.width ?? source.width
  const height = resize.height ?? source.height

  const scaled = (percent: number) => ({
    width: Math.max(1, Math.round((source.width * percent) / 100)),
    height: Math.max(1, Math.round((source.height * percent) / 100)),
  })
  const preset = PRESETS.find((percent) => {
    const size = scaled(percent)
    return size.width === width && size.height === height
  })

  const setWidth = (next: number) =>
    onChange(
      resize.maintainAspect
        ? { width: next, height: Math.max(1, Math.round((next * source.height) / source.width)) }
        : { width: next },
    )
  const setHeight = (next: number) =>
    onChange(
      resize.maintainAspect
        ? { height: next, width: Math.max(1, Math.round((next * source.width) / source.height)) }
        : { height: next },
    )

  const methodItems = RESIZE_METHODS.map(({ label, value }) => ({
    label: value === 'hqx' ? `${label} (${t.resize.pixelArt})` : label,
    value,
  }))
  const presetItems = [
    ...PRESETS.map((percent) => ({ label: `${percent}%`, value: percent })),
    { label: t.resize.custom, value: 'custom' as const },
  ]
  const fitItems = [
    { label: t.resize.stretch, value: 'stretch' as const },
    { label: t.resize.cover, value: 'cover' as const },
    { label: t.resize.contain, value: 'contain' as const },
  ]
  const showBackground = !resize.maintainAspect && resize.fitMethod === 'contain'
  const transparent = resize.transparentBackground && supportsTransparency

  return (
    <div className='flex flex-col gap-5'>
      <SelectOption
        label={t.resize.method}
        value={resize.method}
        items={methodItems}
        onValueChange={(method) => onChange({ method })}
      />
      <SelectOption<number | 'custom'>
        label={t.resize.scale}
        value={preset ?? 'custom'}
        items={presetItems}
        onValueChange={(value) => {
          if (value !== 'custom') onChange(scaled(value))
        }}
      />

      <div className='grid grid-cols-2 gap-3'>
        <Field className='gap-2'>
          <FieldLabel htmlFor={widthId} className='font-normal'>
            {t.resize.width}
          </FieldLabel>
          <NumberInput id={widthId} value={width} min={1} max={MAX_SIZE} onValueChange={setWidth} className='w-full' />
        </Field>
        <Field className='gap-2'>
          <FieldLabel htmlFor={heightId} className='font-normal'>
            {t.resize.height}
          </FieldLabel>
          <NumberInput
            id={heightId}
            value={height}
            min={1}
            max={MAX_SIZE}
            onValueChange={setHeight}
            className='w-full'
          />
        </Field>
      </div>

      <SwitchOption
        label={t.resize.maintainAspect}
        checked={resize.maintainAspect}
        onCheckedChange={(maintainAspect) =>
          onChange(
            maintainAspect
              ? { maintainAspect, height: Math.max(1, Math.round((width * source.height) / source.width)) }
              : { maintainAspect },
          )
        }
      />
      <Reveal show={!resize.maintainAspect}>
        <SelectOption
          label={t.resize.fitMethod}
          value={resize.fitMethod}
          items={fitItems}
          onValueChange={(fitMethod) => onChange({ fitMethod })}
        />
      </Reveal>
      <Reveal show={showBackground}>
        <div className='flex flex-col gap-5'>
          <SwitchOption
            label={t.resize.transparentBackground}
            description={supportsTransparency ? undefined : t.resize.transparentUnsupported}
            checked={transparent}
            disabled={!supportsTransparency}
            onCheckedChange={(transparentBackground) => onChange({ transparentBackground })}
          />
          <Reveal show={!transparent}>
            <ColorOption
              label={t.resize.background}
              value={resize.background}
              onValueChange={(background) => onChange({ background })}
            />
          </Reveal>
        </div>
      </Reveal>

      <Reveal show={BASIC_RESIZE_METHODS.includes(resize.method)}>
        <AdvancedOptions>
          <SwitchOption
            label={t.resize.premultiply}
            checked={resize.premultiply}
            onCheckedChange={(premultiply) => onChange({ premultiply })}
          />
          <SwitchOption
            label={t.resize.linearRGB}
            checked={resize.linearRGB}
            onCheckedChange={(linearRGB) => onChange({ linearRGB })}
          />
        </AdvancedOptions>
      </Reveal>
    </div>
  )
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i

function ColorOption({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string
  description?: string
  value: string
  onValueChange: (value: string) => void
}) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const next = (draft.startsWith('#') ? draft : `#${draft}`).toLowerCase()
    setDraft(null)
    if (HEX_COLOR.test(next) && next !== value) onValueChange(next)
  }

  return (
    <Field orientation='horizontal'>
      <div className='flex flex-1 flex-col gap-1'>
        <FieldLabel htmlFor={id} className='font-normal'>
          {label}
        </FieldLabel>
        {description && <FieldDescription className='text-xs'>{description}</FieldDescription>}
      </div>
      <div className='flex items-center gap-2'>
        <input
          type='color'
          aria-label={label}
          value={value}
          onChange={(e) => onValueChange(e.currentTarget.value)}
          className='size-7 shrink-0 cursor-pointer appearance-none rounded-full border bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0'
        />
        <Input
          id={id}
          value={draft ?? value}
          maxLength={7}
          spellCheck={false}
          autoComplete='off'
          onChange={(e) => setDraft(e.currentTarget.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          className='h-7 w-20 px-2 font-mono text-xs uppercase md:text-xs'
        />
      </div>
    </Field>
  )
}
