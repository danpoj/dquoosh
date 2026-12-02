'use client'

import { useId } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { BASIC_RESIZE_METHODS, RESIZE_METHODS, type Dimensions, type ResizeSettings } from '@/lib/compress/settings'
import { AdvancedOptions, NumberInput, Reveal, SelectOption, SwitchOption } from './option-fields'

const MAX_SIZE = 16384
const PRESETS = [25, 33.33, 50, 100, 200, 300, 400]
const PRESET_ITEMS = [
  ...PRESETS.map((percent) => ({ label: `${percent}%`, value: percent })),
  { label: '직접 입력', value: 'custom' as const },
]

const FIT_METHODS = [
  { label: '늘이기 (stretch)', value: 'stretch' as const },
  { label: '잘라서 맞추기 (contain)', value: 'contain' as const },
]

export function ResizeOptions({
  resize,
  source,
  onChange,
}: {
  resize: ResizeSettings
  source: Dimensions
  onChange: (patch: Partial<ResizeSettings>) => void
}) {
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

  return (
    <div className='flex flex-col gap-5'>
      <SelectOption
        label='리사이즈 방식'
        value={resize.method}
        items={RESIZE_METHODS}
        onValueChange={(method) => onChange({ method })}
      />
      <SelectOption<number | 'custom'>
        label='배율'
        value={preset ?? 'custom'}
        items={PRESET_ITEMS}
        onValueChange={(value) => {
          if (value !== 'custom') onChange(scaled(value))
        }}
      />

      <div className='grid grid-cols-2 gap-3'>
        <Field className='gap-2'>
          <FieldLabel htmlFor={widthId} className='font-normal'>
            너비
          </FieldLabel>
          <NumberInput id={widthId} value={width} min={1} max={MAX_SIZE} onValueChange={setWidth} className='w-full' />
        </Field>
        <Field className='gap-2'>
          <FieldLabel htmlFor={heightId} className='font-normal'>
            높이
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
        label='비율 유지'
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
          label='맞춤 방식'
          value={resize.fitMethod}
          items={FIT_METHODS}
          onValueChange={(fitMethod) => onChange({ fitMethod })}
        />
      </Reveal>

      <Reveal show={BASIC_RESIZE_METHODS.includes(resize.method)}>
        <AdvancedOptions>
          <SwitchOption
            label='알파 사전 곱셈 (premultiply)'
            checked={resize.premultiply}
            onCheckedChange={(premultiply) => onChange({ premultiply })}
          />
          <SwitchOption
            label='선형 RGB에서 리사이즈'
            checked={resize.linearRGB}
            onCheckedChange={(linearRGB) => onChange({ linearRGB })}
          />
        </AdvancedOptions>
      </Reveal>
    </div>
  )
}
