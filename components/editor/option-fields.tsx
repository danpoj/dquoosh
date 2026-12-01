'use client'

import { IconChevronRight } from '@tabler/icons-react'
import { useId, useState, type ReactNode } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * 입력 중에는 자유롭게 타이핑하게 두고, blur/Enter 시점에 범위를 맞춰 반영한다.
 * 입력 도중 값이 튀어 커서가 밀리는 문제를 피하려고 편집 중인 문자열을 따로 들고 있는다.
 */
export function NumberInput({
  value,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  className,
  ...props
}: {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
  id?: string
  disabled?: boolean
  'aria-label'?: string
}) {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const parsed = Number(draft)
    setDraft(null)
    if (draft.trim() === '' || Number.isNaN(parsed)) return
    const stepped = Math.round(parsed / step) * step
    const next = clamp(Number(stepped.toFixed(4)), min, max)
    if (next !== value) onValueChange(next)
  }

  return (
    <Input
      {...props}
      type='number'
      inputMode='decimal'
      min={Number.isFinite(min) ? min : undefined}
      max={Number.isFinite(max) ? max : undefined}
      step={step}
      value={draft ?? String(value)}
      onChange={(e) => setDraft(e.currentTarget.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      className={cn('h-7 w-20 px-2 text-right font-mono text-xs tabular-nums md:text-xs', className)}
    />
  )
}

export function SliderOption({
  label,
  description,
  value,
  onValueChange,
  min,
  max,
  step = 1,
  disabled,
}: {
  label: ReactNode
  description?: ReactNode
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step?: number
  disabled?: boolean
}) {
  const id = useId()
  return (
    <Field data-disabled={disabled} className='gap-2.5'>
      <div className='flex items-center justify-between gap-3'>
        <FieldLabel htmlFor={id} className='font-normal'>
          {label}
        </FieldLabel>
        <NumberInput
          id={id}
          value={value}
          onValueChange={onValueChange}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
        />
      </div>
      <Slider
        aria-label={typeof label === 'string' ? label : undefined}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(next) => onValueChange(next as number)}
      />
      {description && <FieldDescription className='text-xs'>{description}</FieldDescription>}
    </Field>
  )
}

export function NumberOption({
  label,
  description,
  value,
  onValueChange,
  min,
  max,
  step = 1,
  disabled,
}: {
  label: ReactNode
  description?: ReactNode
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
}) {
  const id = useId()
  return (
    <Field orientation='horizontal' data-disabled={disabled}>
      <div className='flex flex-1 flex-col gap-1'>
        <FieldLabel htmlFor={id} className='font-normal'>
          {label}
        </FieldLabel>
        {description && <FieldDescription className='text-xs'>{description}</FieldDescription>}
      </div>
      <NumberInput
        id={id}
        value={value}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className='w-24'
      />
    </Field>
  )
}

export function SwitchOption({
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: ReactNode
  description?: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <Field orientation='horizontal' data-disabled={disabled}>
      <div className='flex flex-1 flex-col gap-1'>
        <FieldLabel htmlFor={id} className='font-normal'>
          {label}
        </FieldLabel>
        {description && <FieldDescription className='text-xs'>{description}</FieldDescription>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </Field>
  )
}

export type SelectOptionItem<T> = { label: string; value: T }

export function SelectOption<T extends string | number>({
  label,
  description,
  value,
  items,
  onValueChange,
  disabled,
}: {
  label: ReactNode
  description?: ReactNode
  value: T
  items: readonly SelectOptionItem<T>[]
  onValueChange: (value: T) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <Field data-disabled={disabled} className='gap-2'>
      <FieldLabel htmlFor={id} className='font-normal'>
        {label}
      </FieldLabel>
      <Select
        items={items}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== null) onValueChange(next as T)
        }}
      >
        <SelectTrigger id={id} size='sm' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {description && <FieldDescription className='text-xs'>{description}</FieldDescription>}
    </Field>
  )
}

/** 자주 쓰지 않는 옵션을 접어 두는 영역 */
export function AdvancedOptions({ children }: { children: ReactNode }) {
  return (
    <Collapsible className='-mx-4 -mb-4 border-t'>
      <CollapsibleTrigger className='group/advanced flex h-11 w-full cursor-pointer items-center gap-2 px-4 text-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset'>
        <IconChevronRight
          aria-hidden='true'
          className='size-4 text-muted-foreground transition-transform group-data-panel-open/advanced:rotate-90'
        />
        고급 설정
      </CollapsibleTrigger>
      <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none'>
        <div className='flex flex-col gap-5 px-4 pt-1 pb-5'>{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
