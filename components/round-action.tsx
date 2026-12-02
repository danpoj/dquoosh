'use client'

import type { ReactElement, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export type BlobColor = 'blue' | 'green' | 'orange' | 'purple' | 'red'

export function RoundAction({
  label,
  blob,
  onClick,
  wrap,
  children,
}: {
  label: string
  blob: BlobColor
  onClick?: () => void
  wrap?: (button: ReactElement) => ReactElement
  children: ReactNode
}) {
  const button = (
    <Button
      variant='ghost'
      size='icon-lg'
      aria-label={label}
      onClick={onClick}
      style={{ backgroundImage: `url(/blobs/blob-${blob}.svg)` }}
      className='size-12 rounded-full bg-transparent bg-contain bg-center bg-no-repeat text-white drop-shadow-sm transition-transform hover:scale-110 hover:bg-transparent hover:text-white active:scale-95 data-popup-open:scale-110 dark:hover:bg-transparent'
    />
  )

  return (
    <Tooltip>
      <TooltipTrigger render={wrap ? wrap(button) : button}>{children}</TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}
